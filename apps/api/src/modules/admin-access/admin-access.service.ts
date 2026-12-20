import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AdminMembershipStatus, SystemRoleKey } from '@prisma/client';
import { AuthUserSummary, PERMISSIONS } from '@vyora/shared-types';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { sanitizePlainText } from '../../common/security/sanitize.util';
import {
  CreateCustomRoleDto,
  InviteAdminDto,
  UpdateMembershipDto,
  UpdateRoleDto,
} from './admin-access.dto';

const VALID_PERMISSION_SET = new Set<string>(PERMISSIONS);

@Injectable()
export class AdminAccessService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  private validatePermissionsList(perms: string[], actor: AuthUserSummary) {
    for (const p of perms) {
      if (!VALID_PERMISSION_SET.has(p)) {
        throw new BadRequestException(`Unknown permission: ${p}`);
      }
      if (!actor.isOwner && !actor.permissions.includes(p as never)) {
        throw new ForbiddenException(
          `Privilege escalation prevented: you cannot grant permission "${p}" that you do not hold.`,
        );
      }
    }
  }

  async listMemberships() {
    return this.prisma.adminMembership.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            avatarUrl: true,
            lastLoginAt: true,
          },
        },
        role: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async inviteAdmin(dto: InviteAdminDto, actor: AuthUserSummary) {
    const email = dto.email.trim().toLowerCase();
    const role = await this.prisma.role.findUnique({ where: { id: dto.roleId } });
    if (!role) throw new NotFoundException('Selected role not found.');

    if (role.key === SystemRoleKey.OWNER && !actor.isOwner) {
      throw new ForbiddenException('Only an Owner can assign the Owner role.');
    }

    const customPermissions = dto.customPermissions || [];
    this.validatePermissionsList(customPermissions, actor);

    if (!actor.isOwner) {
      this.validatePermissionsList(role.permissions, actor);
    }

    const existingMembership = await this.prisma.adminMembership.findFirst({
      where: { user: { email } },
    });
    if (existingMembership && existingMembership.status !== AdminMembershipStatus.REVOKED) {
      throw new BadRequestException('An admin membership already exists for this email.');
    }

    const membership = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email },
        update: dto.name ? { name: sanitizePlainText(dto.name) } : {},
        create: {
          email,
          name: dto.name ? sanitizePlainText(dto.name) : email.split('@')[0],
          emailVerified: false,
        },
      });

      const record = await tx.adminMembership.upsert({
        where: { userId: user.id },
        update: {
          roleId: role.id,
          status: AdminMembershipStatus.INVITED,
          customPermissions,
          invitedById: actor.id,
          invitedAt: new Date(),
          suspendedAt: null,
          revokedAt: null,
          notes: dto.notes ? sanitizePlainText(dto.notes) : null,
        },
        create: {
          userId: user.id,
          roleId: role.id,
          status: AdminMembershipStatus.INVITED,
          customPermissions,
          invitedById: actor.id,
          notes: dto.notes ? sanitizePlainText(dto.notes) : null,
        },
        include: { user: true, role: true },
      });

      return record;
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'ADMIN_INVITED',
      targetType: 'AdminMembership',
      targetId: membership.id,
      metadata: { invitedEmail: email, roleName: role.name },
    });

    await this.notifications.sendEmail({
      to: email,
      subject: 'Administrator Invitation',
      template: 'admin-invitation',
      heading: 'You have been invited to VYORA Studio Admin',
      bodyHtml: `<p>You have been granted <strong>${sanitizePlainText(role.name)}</strong> access to the VYORA Studio Control Panel.</p><p>Click the Admin link in the studio footer and sign in with this Google account (${sanitizePlainText(email)}) to activate your access.</p>`,
    });

    return membership;
  }

  async updateMembership(id: string, dto: UpdateMembershipDto, actor: AuthUserSummary) {
    const existing = await this.prisma.adminMembership.findUnique({
      where: { id },
      include: { user: true, role: true },
    });
    if (!existing) throw new NotFoundException('Admin membership not found.');

    // Prevent non-Owner from editing their own permissions/role/status
    if (existing.userId === actor.id && !actor.isOwner) {
      throw new ForbiddenException('You cannot modify your own permissions or membership.');
    }

    // Protect Owner privileges against accidental deletion, demotion, or suspension
    if (existing.role.key === SystemRoleKey.OWNER) {
      if (dto.status && dto.status !== AdminMembershipStatus.ACTIVE) {
        throw new ForbiddenException('Owner membership cannot be suspended or revoked.');
      }
      if (dto.roleId && dto.roleId !== existing.roleId) {
        throw new ForbiddenException('Owner role cannot be demoted.');
      }
    }

    if (dto.roleId) {
      const targetRole = await this.prisma.role.findUnique({ where: { id: dto.roleId } });
      if (!targetRole) throw new NotFoundException('Target role not found.');
      if (targetRole.key === SystemRoleKey.OWNER && !actor.isOwner) {
        throw new ForbiddenException('Only an Owner can promote someone to Owner.');
      }
      if (!actor.isOwner) {
        this.validatePermissionsList(targetRole.permissions, actor);
      }
    }

    if (dto.customPermissions) {
      this.validatePermissionsList(dto.customPermissions, actor);
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const record = await tx.adminMembership.update({
        where: { id },
        data: {
          ...(dto.roleId ? { roleId: dto.roleId } : {}),
          ...(dto.customPermissions ? { customPermissions: dto.customPermissions } : {}),
          ...(dto.notes !== undefined ? { notes: dto.notes ? sanitizePlainText(dto.notes) : null } : {}),
          ...(dto.status
            ? {
                status: dto.status,
                ...(dto.status === AdminMembershipStatus.ACTIVE
                  ? { activatedAt: new Date(), suspendedAt: null, revokedAt: null }
                  : {}),
                ...(dto.status === AdminMembershipStatus.SUSPENDED ? { suspendedAt: new Date() } : {}),
                ...(dto.status === AdminMembershipStatus.REVOKED ? { revokedAt: new Date() } : {}),
              }
            : {}),
        },
        include: { user: true, role: true },
      });

      // Immediately revoke active sessions on suspend or revoke
      if (
        dto.status === AdminMembershipStatus.SUSPENDED ||
        dto.status === AdminMembershipStatus.REVOKED
      ) {
        await tx.session.updateMany({
          where: { userId: existing.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      return record;
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'ADMIN_MEMBERSHIP_UPDATED',
      targetType: 'AdminMembership',
      targetId: id,
      metadata: {
        targetEmail: existing.user.email,
        status: updated.status,
        roleKey: updated.role.key,
      },
    });

    return updated;
  }

  async revokeMembership(id: string, actor: AuthUserSummary) {
    return this.updateMembership(id, { status: AdminMembershipStatus.REVOKED }, actor);
  }

  async listRoles() {
    return this.prisma.role.findMany({
      include: {
        _count: { select: { memberships: true } },
      },
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
    });
  }

  async createCustomRole(dto: CreateCustomRoleDto, actor: AuthUserSummary) {
    if (!actor.isOwner) {
      throw new ForbiddenException('Only the Studio Owner can create custom roles.');
    }
    this.validatePermissionsList(dto.permissions, actor);

    const cleanName = sanitizePlainText(dto.name);
    const existing = await this.prisma.role.findUnique({ where: { name: cleanName } });
    if (existing) throw new BadRequestException(`Role "${cleanName}" already exists.`);

    const role = await this.prisma.role.create({
      data: {
        key: SystemRoleKey.CUSTOM_ROLE,
        name: cleanName,
        description: dto.description ? sanitizePlainText(dto.description) : null,
        isSystem: false,
        isProtected: false,
        permissions: Array.from(new Set(dto.permissions)),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'ROLE_CREATED',
      targetType: 'Role',
      targetId: role.id,
      metadata: { name: role.name, permissions: role.permissions },
    });

    return role;
  }

  async updateRole(id: string, dto: UpdateRoleDto, actor: AuthUserSummary) {
    if (!actor.isOwner) {
      throw new ForbiddenException('Only the Studio Owner can modify roles.');
    }
    const existing = await this.prisma.role.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Role not found.');
    if (existing.isProtected) {
      throw new ForbiddenException('Protected system role (OWNER) cannot be modified.');
    }

    if (dto.permissions) {
      this.validatePermissionsList(dto.permissions, actor);
    }

    const updated = await this.prisma.role.update({
      where: { id },
      data: {
        ...(dto.name ? { name: sanitizePlainText(dto.name) } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description ? sanitizePlainText(dto.description) : null }
          : {}),
        ...(dto.permissions ? { permissions: Array.from(new Set(dto.permissions)) } : {}),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'ROLE_UPDATED',
      targetType: 'Role',
      targetId: id,
      metadata: { name: updated.name },
    });

    return updated;
  }

  async deleteRole(id: string, actor: AuthUserSummary) {
    if (!actor.isOwner) {
      throw new ForbiddenException('Only the Studio Owner can delete roles.');
    }
    const existing = await this.prisma.role.findUnique({
      where: { id },
      include: { _count: { select: { memberships: true } } },
    });
    if (!existing) throw new NotFoundException('Role not found.');
    if (existing.isSystem || existing.isProtected) {
      throw new ForbiddenException('System roles cannot be deleted.');
    }
    if (existing._count.memberships > 0) {
      throw new BadRequestException('Reassign members before deleting this role.');
    }

    await this.prisma.role.delete({ where: { id } });
    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'ROLE_DELETED',
      targetType: 'Role',
      targetId: id,
      metadata: { name: existing.name },
    });

    return { deleted: true };
  }

  async listAuditLogs(page = 1, limit = 40, action?: string) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const where = action ? { action } : {};

    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return { items, total, page: safePage, limit: safeLimit };
  }
}
