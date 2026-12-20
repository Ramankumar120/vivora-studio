import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProjectStatus } from '@prisma/client';
import { AuthUserSummary } from '@vyora/shared-types';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CacheService } from '../../common/cache/cache.service';
import { AuditService } from '../../common/audit/audit.service';
import { sanitizePlainText, sanitizeRichText, slugify } from '../../common/security/sanitize.util';
import { AssignProjectMemberDto, CreateProjectDto } from './projects.dto';

const CACHE_PROJECTS_PREFIX = 'vyora:public:projects:';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly audit: AuditService,
  ) {}

  private hasFullProjectAccess(user: AuthUserSummary): boolean {
    return user.isOwner || user.permissions.includes('projects:read_all');
  }

  private async assertProjectAccess(projectId: string, user: AuthUserSummary) {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, deletedAt: null },
      include: {
        projectManager: { select: { id: true, name: true, email: true, avatarUrl: true } },
        assignments: {
          include: {
            user: { select: { id: true, name: true, email: true, avatarUrl: true } },
          },
        },
        timelineEvents: { orderBy: { createdAt: 'desc' }, take: 30 },
        hiringOpenings: {
          select: { id: true, roleTitle: true, slug: true, status: true, headcount: true },
        },
        paymentRecords: true,
      },
    });

    if (!project) throw new NotFoundException('Project not found.');

    if (!this.hasFullProjectAccess(user)) {
      const isManager = project.projectManagerId === user.id;
      const isAssigned = project.assignments.some((a) => a.userId === user.id);
      if (!isManager && !isAssigned) {
        throw new ForbiddenException('You are not assigned to this project.');
      }
    }

    return project;
  }

  async listPublicProjects(params: { category?: string; featured?: boolean }) {
    const cacheKey = `${CACHE_PROJECTS_PREFIX}${params.category || 'all'}:${params.featured ? 'feat' : 'all'}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const rows = await this.prisma.project.findMany({
      where: {
        isPublic: true,
        deletedAt: null,
        ...(params.category ? { category: params.category } : {}),
        ...(params.featured ? { isFeatured: true } : {}),
      },
      orderBy: [{ isFeatured: 'desc' }, { completedAt: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        slug: true,
        name: true,
        clientName: true,
        clientPublic: true,
        industry: true,
        category: true,
        summary: true,
        techStack: true,
        timelineLabel: true,
        completedAt: true,
        isFeatured: true,
        coverImageUrl: true,
      },
    });

    const sanitized = rows.map((p) => ({
      ...p,
      clientName: p.clientPublic ? p.clientName : null,
    }));

    await this.cache.set(cacheKey, sanitized, 300);
    return sanitized;
  }

  async getPublicProjectBySlug(slug: string) {
    const cleanSlug = slugify(slug);
    const project = await this.prisma.project.findFirst({
      where: { slug: cleanSlug, isPublic: true, deletedAt: null },
      select: {
        id: true,
        slug: true,
        name: true,
        clientName: true,
        clientPublic: true,
        industry: true,
        category: true,
        summary: true,
        description: true,
        objectives: true,
        outcomes: true,
        scope: true,
        deliverables: true,
        techStack: true,
        caseStudy: true,
        timelineLabel: true,
        completedAt: true,
        isFeatured: true,
        coverImageUrl: true,
        galleryUrls: true,
        videoUrl: true,
        seoTitle: true,
        seoDescription: true,
      },
    });

    if (!project) throw new NotFoundException('Project not found.');

    return {
      ...project,
      clientName: project.clientPublic ? project.clientName : null,
    };
  }

  async listAdminProjects(user: AuthUserSummary, params: { status?: ProjectStatus; search?: string }) {
    const fullAccess = this.hasFullProjectAccess(user);
    const where: Prisma.ProjectWhereInput = {
      deletedAt: null,
      ...(params.status ? { status: params.status } : {}),
      ...(params.search
        ? {
            OR: [
              { name: { contains: params.search, mode: 'insensitive' } },
              { category: { contains: params.search, mode: 'insensitive' } },
              { clientName: { contains: params.search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(fullAccess
        ? {}
        : {
            OR: [{ projectManagerId: user.id }, { assignments: { some: { userId: user.id } } }],
          }),
    };

    return this.prisma.project.findMany({
      where,
      include: {
        projectManager: { select: { id: true, name: true, email: true } },
        _count: { select: { assignments: true, hiringOpenings: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getAdminProject(id: string, user: AuthUserSummary) {
    return this.assertProjectAccess(id, user);
  }

  async createProject(dto: CreateProjectDto, user: AuthUserSummary) {
    const slug = slugify(dto.slug || dto.name);
    if (!slug) throw new BadRequestException('Invalid project slug.');

    const exists = await this.prisma.project.findUnique({ where: { slug } });
    if (exists) throw new BadRequestException(`Project slug "${slug}" already exists.`);

    const project = await this.prisma.$transaction(async (tx) => {
      const created = await tx.project.create({
        data: {
          slug,
          name: sanitizePlainText(dto.name),
          clientName: dto.clientName ? sanitizePlainText(dto.clientName) : null,
          clientPublic: dto.clientPublic ?? false,
          industry: dto.industry ? sanitizePlainText(dto.industry) : null,
          category: sanitizePlainText(dto.category),
          summary: sanitizePlainText(dto.summary),
          description: sanitizeRichText(dto.description),
          objectives: dto.objectives ? sanitizePlainText(dto.objectives) : null,
          outcomes: dto.outcomes ? sanitizePlainText(dto.outcomes) : null,
          scope: dto.scope ? sanitizePlainText(dto.scope) : null,
          deliverables: (dto.deliverables || []).map(sanitizePlainText),
          techStack: (dto.techStack || []).map(sanitizePlainText),
          requiredSkills: (dto.requiredSkills || []).map(sanitizePlainText),
          caseStudy: dto.caseStudy ? sanitizeRichText(dto.caseStudy) : null,
          budget: dto.budget ?? null,
          currency: dto.currency || 'USD',
          timelineLabel: dto.timelineLabel ? sanitizePlainText(dto.timelineLabel) : null,
          startDate: dto.startDate ? new Date(dto.startDate) : null,
          deadline: dto.deadline ? new Date(dto.deadline) : null,
          completedAt: dto.completedAt ? new Date(dto.completedAt) : null,
          status: dto.status || ProjectStatus.PLANNING,
          isFeatured: dto.isFeatured ?? false,
          isPublic: dto.isPublic ?? false,
          coverImageUrl: dto.coverImageUrl ?? null,
          galleryUrls: dto.galleryUrls || [],
          videoUrl: dto.videoUrl ?? null,
          seoTitle: dto.seoTitle ? sanitizePlainText(dto.seoTitle) : null,
          seoDescription: dto.seoDescription ? sanitizePlainText(dto.seoDescription) : null,
          projectManagerId: dto.projectManagerId ?? user.id,
        },
      });

      await tx.projectTimelineEvent.create({
        data: {
          projectId: created.id,
          actorId: user.id,
          eventType: 'PROJECT_CREATED',
          message: `Project "${created.name}" created by ${user.email}.`,
        },
      });

      return created;
    });

    await this.cache.delByPrefix(CACHE_PROJECTS_PREFIX);
    await this.audit.record({
      actorId: user.id,
      actorEmail: user.email,
      action: 'PROJECT_CREATED',
      targetType: 'Project',
      targetId: project.id,
      metadata: { slug: project.slug },
    });

    return project;
  }

  async updateProject(id: string, dto: Partial<CreateProjectDto>, user: AuthUserSummary) {
    await this.assertProjectAccess(id, user);

    const updated = await this.prisma.$transaction(async (tx) => {
      const record = await tx.project.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: sanitizePlainText(dto.name) } : {}),
          ...(dto.slug !== undefined ? { slug: slugify(dto.slug) } : {}),
          ...(dto.clientName !== undefined
            ? { clientName: dto.clientName ? sanitizePlainText(dto.clientName) : null }
            : {}),
          ...(dto.clientPublic !== undefined ? { clientPublic: dto.clientPublic } : {}),
          ...(dto.industry !== undefined
            ? { industry: dto.industry ? sanitizePlainText(dto.industry) : null }
            : {}),
          ...(dto.category !== undefined ? { category: sanitizePlainText(dto.category) } : {}),
          ...(dto.summary !== undefined ? { summary: sanitizePlainText(dto.summary) } : {}),
          ...(dto.description !== undefined ? { description: sanitizeRichText(dto.description) } : {}),
          ...(dto.objectives !== undefined
            ? { objectives: dto.objectives ? sanitizePlainText(dto.objectives) : null }
            : {}),
          ...(dto.outcomes !== undefined
            ? { outcomes: dto.outcomes ? sanitizePlainText(dto.outcomes) : null }
            : {}),
          ...(dto.scope !== undefined ? { scope: dto.scope ? sanitizePlainText(dto.scope) : null } : {}),
          ...(dto.deliverables !== undefined
            ? { deliverables: dto.deliverables.map(sanitizePlainText) }
            : {}),
          ...(dto.techStack !== undefined ? { techStack: dto.techStack.map(sanitizePlainText) } : {}),
          ...(dto.requiredSkills !== undefined
            ? { requiredSkills: dto.requiredSkills.map(sanitizePlainText) }
            : {}),
          ...(dto.caseStudy !== undefined
            ? { caseStudy: dto.caseStudy ? sanitizeRichText(dto.caseStudy) : null }
            : {}),
          ...(dto.budget !== undefined ? { budget: dto.budget } : {}),
          ...(dto.currency !== undefined ? { currency: dto.currency } : {}),
          ...(dto.timelineLabel !== undefined
            ? { timelineLabel: dto.timelineLabel ? sanitizePlainText(dto.timelineLabel) : null }
            : {}),
          ...(dto.startDate !== undefined
            ? { startDate: dto.startDate ? new Date(dto.startDate) : null }
            : {}),
          ...(dto.deadline !== undefined
            ? { deadline: dto.deadline ? new Date(dto.deadline) : null }
            : {}),
          ...(dto.completedAt !== undefined
            ? { completedAt: dto.completedAt ? new Date(dto.completedAt) : null }
            : {}),
          ...(dto.status !== undefined ? { status: dto.status } : {}),
          ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
          ...(dto.isPublic !== undefined ? { isPublic: dto.isPublic } : {}),
          ...(dto.coverImageUrl !== undefined ? { coverImageUrl: dto.coverImageUrl } : {}),
          ...(dto.galleryUrls !== undefined ? { galleryUrls: dto.galleryUrls } : {}),
          ...(dto.videoUrl !== undefined ? { videoUrl: dto.videoUrl } : {}),
          ...(dto.seoTitle !== undefined
            ? { seoTitle: dto.seoTitle ? sanitizePlainText(dto.seoTitle) : null }
            : {}),
          ...(dto.seoDescription !== undefined
            ? { seoDescription: dto.seoDescription ? sanitizePlainText(dto.seoDescription) : null }
            : {}),
          ...(dto.projectManagerId !== undefined ? { projectManagerId: dto.projectManagerId } : {}),
        },
      });

      await tx.projectTimelineEvent.create({
        data: {
          projectId: id,
          actorId: user.id,
          eventType: 'PROJECT_UPDATED',
          message: `Project updated by ${user.email}.`,
        },
      });

      return record;
    });

    await this.cache.delByPrefix(CACHE_PROJECTS_PREFIX);
    await this.audit.record({
      actorId: user.id,
      actorEmail: user.email,
      action: 'PROJECT_UPDATED',
      targetType: 'Project',
      targetId: id,
    });

    return updated;
  }

  async deleteProject(id: string, user: AuthUserSummary) {
    await this.assertProjectAccess(id, user);

    await this.prisma.project.update({
      where: { id },
      data: { deletedAt: new Date(), isPublic: false, status: ProjectStatus.ARCHIVED },
    });

    await this.cache.delByPrefix(CACHE_PROJECTS_PREFIX);
    await this.audit.record({
      actorId: user.id,
      actorEmail: user.email,
      action: 'PROJECT_DELETED',
      targetType: 'Project',
      targetId: id,
    });

    return { deleted: true };
  }

  async assignMember(projectId: string, dto: AssignProjectMemberDto, actor: AuthUserSummary) {
    await this.assertProjectAccess(projectId, actor);

    const assignment = await this.prisma.projectAssignment.upsert({
      where: { projectId_userId: { projectId, userId: dto.userId } },
      update: { roleInProject: sanitizePlainText(dto.roleInProject) },
      create: {
        projectId,
        userId: dto.userId,
        roleInProject: sanitizePlainText(dto.roleInProject),
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    await this.prisma.projectTimelineEvent.create({
      data: {
        projectId,
        actorId: actor.id,
        eventType: 'MEMBER_ASSIGNED',
        message: `Assigned ${assignment.user.name} as ${assignment.roleInProject}.`,
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'PROJECT_MEMBER_ASSIGNED',
      targetType: 'Project',
      targetId: projectId,
      metadata: { memberId: dto.userId, roleInProject: assignment.roleInProject },
    });

    return assignment;
  }

  async removeMember(projectId: string, userId: string, actor: AuthUserSummary) {
    await this.assertProjectAccess(projectId, actor);

    await this.prisma.projectAssignment.deleteMany({
      where: { projectId, userId },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'PROJECT_MEMBER_REMOVED',
      targetType: 'Project',
      targetId: projectId,
      metadata: { memberId: userId },
    });

    return { removed: true };
  }
}
