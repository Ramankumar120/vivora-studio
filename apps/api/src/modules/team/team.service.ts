import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CacheService } from '../../common/cache/cache.service';
import { AuditService } from '../../common/audit/audit.service';
import { sanitizePlainText } from '../../common/security/sanitize.util';
import { UpsertTeamMemberDto } from './team.dto';

const CACHE_PUBLIC_TEAM_KEY = 'vyora:public:team';

@Injectable()
export class TeamService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly audit: AuditService,
  ) {}

  async listPublicTeam() {
    const cached = await this.cache.get(CACHE_PUBLIC_TEAM_KEY);
    if (cached) return cached;

    const members = await this.prisma.teamMemberProfile.findMany({
      where: { isPublic: true, isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        roleTitle: true,
        department: true,
        bio: true,
        avatarUrl: true,
        skills: true,
        socialLinks: true,
      },
    });

    await this.cache.set(CACHE_PUBLIC_TEAM_KEY, members, 300);
    return members;
  }

  async listAdminTeam() {
    return this.prisma.teamMemberProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            assignments: {
              include: {
                project: { select: { id: true, name: true, status: true } },
              },
            },
          },
        },
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createTeamMember(dto: UpsertTeamMemberDto, actorId: string, actorEmail: string) {
    const member = await this.prisma.teamMemberProfile.create({
      data: {
        userId: dto.userId ?? null,
        name: sanitizePlainText(dto.name),
        roleTitle: sanitizePlainText(dto.roleTitle),
        department: dto.department ? sanitizePlainText(dto.department) : null,
        bio: sanitizePlainText(dto.bio),
        avatarUrl: dto.avatarUrl ?? null,
        skills: (dto.skills || []).map(sanitizePlainText),
        availability: dto.availability ? sanitizePlainText(dto.availability) : 'AVAILABLE',
        socialLinks: (dto.socialLinks || {}) as Prisma.InputJsonValue,
        isPublic: dto.isPublic ?? true,
        isActive: dto.isActive ?? true,
        displayOrder: dto.displayOrder ?? 0,
      },
    });

    await this.cache.del(CACHE_PUBLIC_TEAM_KEY);
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'TEAM_MEMBER_CREATED',
      targetType: 'TeamMemberProfile',
      targetId: member.id,
      metadata: { name: member.name },
    });

    return member;
  }

  async updateTeamMember(id: string, dto: Partial<UpsertTeamMemberDto>, actorId: string, actorEmail: string) {
    const existing = await this.prisma.teamMemberProfile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Team member not found.');

    const updated = await this.prisma.teamMemberProfile.update({
      where: { id },
      data: {
        ...(dto.userId !== undefined ? { userId: dto.userId } : {}),
        ...(dto.name !== undefined ? { name: sanitizePlainText(dto.name) } : {}),
        ...(dto.roleTitle !== undefined ? { roleTitle: sanitizePlainText(dto.roleTitle) } : {}),
        ...(dto.department !== undefined
          ? { department: dto.department ? sanitizePlainText(dto.department) : null }
          : {}),
        ...(dto.bio !== undefined ? { bio: sanitizePlainText(dto.bio) } : {}),
        ...(dto.avatarUrl !== undefined ? { avatarUrl: dto.avatarUrl } : {}),
        ...(dto.skills !== undefined ? { skills: dto.skills.map(sanitizePlainText) } : {}),
        ...(dto.availability !== undefined ? { availability: sanitizePlainText(dto.availability) } : {}),
        ...(dto.socialLinks !== undefined ? { socialLinks: dto.socialLinks as Prisma.InputJsonValue } : {}),
        ...(dto.isPublic !== undefined ? { isPublic: dto.isPublic } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
      },
    });

    await this.cache.del(CACHE_PUBLIC_TEAM_KEY);
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'TEAM_MEMBER_UPDATED',
      targetType: 'TeamMemberProfile',
      targetId: id,
    });

    return updated;
  }

  async deleteTeamMember(id: string, actorId: string, actorEmail: string) {
    const existing = await this.prisma.teamMemberProfile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Team member not found.');

    await this.prisma.teamMemberProfile.delete({ where: { id } });
    await this.cache.del(CACHE_PUBLIC_TEAM_KEY);
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'TEAM_MEMBER_DELETED',
      targetType: 'TeamMemberProfile',
      targetId: id,
    });

    return { deleted: true };
  }
}
