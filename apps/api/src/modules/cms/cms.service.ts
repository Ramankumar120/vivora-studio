import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, PublishStatus } from '@prisma/client';
import { BRAND_DEFAULTS, PublicStudioSettings } from '@vyora/shared-types';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CacheService } from '../../common/cache/cache.service';
import { AuditService } from '../../common/audit/audit.service';
import { sanitizePlainText, slugify } from '../../common/security/sanitize.util';
import { UpdateSitePageDto, UpdateStudioSettingsDto, UpsertServiceDto } from './cms.dto';

const CACHE_SETTINGS_KEY = 'vyora:public:settings';
const CACHE_PAGE_PREFIX = 'vyora:public:page:';
const CACHE_SERVICES_KEY = 'vyora:public:services';

@Injectable()
export class CmsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly audit: AuditService,
  ) {}

  async getPublicSettings(): Promise<PublicStudioSettings> {
    const cached = await this.cache.get<PublicStudioSettings>(CACHE_SETTINGS_KEY);
    if (cached) return cached;

    const settings = await this.prisma.studioSettings.findUnique({ where: { id: 'singleton' } });
    const result: PublicStudioSettings = {
      studioName: settings?.studioName || BRAND_DEFAULTS.studioName,
      shortName: settings?.shortName || BRAND_DEFAULTS.shortName,
      tagline: settings?.tagline || BRAND_DEFAULTS.tagline,
      descriptor: settings?.descriptor || BRAND_DEFAULTS.descriptor,
      establishedYear: settings?.establishedYear || BRAND_DEFAULTS.establishedYear,
      logoUrl: settings?.logoUrl ?? null,
      primaryColor: settings?.primaryColor || BRAND_DEFAULTS.primaryAccent,
      backgroundColor: settings?.backgroundColor || BRAND_DEFAULTS.primaryBackground,
      textColor: settings?.textColor || BRAND_DEFAULTS.primaryText,
      mutedColor: settings?.mutedColor || BRAND_DEFAULTS.secondaryText,
      contactEmail: settings?.contactEmail ?? null,
      contactPhone: settings?.contactPhone ?? null,
      locationText: settings?.locationText ?? null,
      socialLinks: (settings?.socialLinks as Record<string, string>) || {},
      seoTitle: settings?.seoTitle || `${BRAND_DEFAULTS.studioName} — ${BRAND_DEFAULTS.category}`,
      seoDescription: settings?.seoDescription || BRAND_DEFAULTS.tagline,
      announcementBanner: (settings?.announcementBanner as PublicStudioSettings['announcementBanner']) ?? null,
      footerConfig: (settings?.footerConfig as PublicStudioSettings['footerConfig']) || {
        copyrightText: `© ${BRAND_DEFAULTS.establishedYear} ${BRAND_DEFAULTS.studioName}. All rights reserved.`,
        columns: [],
      },
      navigationLinks: (settings?.navigationLinks as PublicStudioSettings['navigationLinks']) || [],
    };

    await this.cache.set(CACHE_SETTINGS_KEY, result, 300);
    return result;
  }

  async getAdminSettings() {
    return this.prisma.studioSettings.findUnique({ where: { id: 'singleton' } });
  }

  async updateAdminSettings(dto: UpdateStudioSettingsDto, actorId: string, actorEmail: string) {
    const data: Prisma.StudioSettingsUpdateInput = {
      ...(dto.studioName !== undefined ? { studioName: sanitizePlainText(dto.studioName) } : {}),
      ...(dto.shortName !== undefined ? { shortName: sanitizePlainText(dto.shortName) } : {}),
      ...(dto.tagline !== undefined ? { tagline: sanitizePlainText(dto.tagline) } : {}),
      ...(dto.descriptor !== undefined ? { descriptor: sanitizePlainText(dto.descriptor) } : {}),
      ...(dto.establishedYear !== undefined ? { establishedYear: sanitizePlainText(dto.establishedYear) } : {}),
      ...(dto.logoAssetId !== undefined ? { logoAssetId: dto.logoAssetId } : {}),
      ...(dto.logoUrl !== undefined ? { logoUrl: dto.logoUrl } : {}),
      ...(dto.primaryColor !== undefined ? { primaryColor: sanitizePlainText(dto.primaryColor) } : {}),
      ...(dto.backgroundColor !== undefined ? { backgroundColor: sanitizePlainText(dto.backgroundColor) } : {}),
      ...(dto.textColor !== undefined ? { textColor: sanitizePlainText(dto.textColor) } : {}),
      ...(dto.mutedColor !== undefined ? { mutedColor: sanitizePlainText(dto.mutedColor) } : {}),
      ...(dto.contactEmail !== undefined ? { contactEmail: dto.contactEmail ? sanitizePlainText(dto.contactEmail) : null } : {}),
      ...(dto.contactPhone !== undefined ? { contactPhone: dto.contactPhone ? sanitizePlainText(dto.contactPhone) : null } : {}),
      ...(dto.locationText !== undefined ? { locationText: dto.locationText ? sanitizePlainText(dto.locationText) : null } : {}),
      ...(dto.socialLinks !== undefined ? { socialLinks: dto.socialLinks as Prisma.InputJsonValue } : {}),
      ...(dto.seoTitle !== undefined ? { seoTitle: sanitizePlainText(dto.seoTitle) } : {}),
      ...(dto.seoDescription !== undefined ? { seoDescription: sanitizePlainText(dto.seoDescription) } : {}),
      ...(dto.announcementBanner !== undefined
        ? {
            announcementBanner:
              dto.announcementBanner === null
                ? Prisma.JsonNull
                : (dto.announcementBanner as Prisma.InputJsonValue),
          }
        : {}),
      ...(dto.footerConfig !== undefined ? { footerConfig: dto.footerConfig as Prisma.InputJsonValue } : {}),
      ...(dto.navigationLinks !== undefined ? { navigationLinks: dto.navigationLinks as Prisma.InputJsonValue } : {}),
      ...(dto.emailSettings !== undefined ? { emailSettings: dto.emailSettings as Prisma.InputJsonValue } : {}),
    };

    const updated = await this.prisma.studioSettings.upsert({
      where: { id: 'singleton' },
      update: data,
      create: {
        id: 'singleton',
        ...(data as Prisma.StudioSettingsCreateInput),
      },
    });

    await this.cache.del(CACHE_SETTINGS_KEY);
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'STUDIO_SETTINGS_UPDATED',
      targetType: 'StudioSettings',
      targetId: 'singleton',
    });

    return updated;
  }

  async getPublicPage(slug: string) {
    const cleanSlug = slugify(slug);
    const cacheKey = `${CACHE_PAGE_PREFIX}${cleanSlug}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const page = await this.prisma.sitePageContent.findUnique({ where: { slug: cleanSlug } });
    if (!page || !page.isPublished || !page.publishedPayload) {
      throw new NotFoundException(`Published page "${cleanSlug}" not found.`);
    }

    const result = {
      slug: page.slug,
      title: page.title,
      version: page.version,
      publishedAt: page.publishedAt,
      payload: page.publishedPayload,
    };

    await this.cache.set(cacheKey, result, 300);
    return result;
  }

  async listAdminPages() {
    return this.prisma.sitePageContent.findMany({
      orderBy: { slug: 'asc' },
    });
  }

  async getAdminPage(slug: string) {
    const page = await this.prisma.sitePageContent.findUnique({ where: { slug: slugify(slug) } });
    if (!page) throw new NotFoundException(`CMS page "${slug}" not found.`);
    return page;
  }

  async updateAdminPageDraft(slug: string, dto: UpdateSitePageDto, actorId: string, actorEmail: string) {
    const cleanSlug = slugify(slug);
    const updated = await this.prisma.sitePageContent.upsert({
      where: { slug: cleanSlug },
      update: {
        ...(dto.title ? { title: sanitizePlainText(dto.title) } : {}),
        draftPayload: dto.draftPayload as Prisma.InputJsonValue,
        updatedById: actorId,
      },
      create: {
        slug: cleanSlug,
        title: dto.title ? sanitizePlainText(dto.title) : cleanSlug,
        draftPayload: dto.draftPayload as Prisma.InputJsonValue,
        updatedById: actorId,
      },
    });

    await this.audit.record({
      actorId,
      actorEmail,
      action: 'CMS_PAGE_DRAFT_SAVED',
      targetType: 'SitePageContent',
      targetId: updated.id,
      metadata: { slug: cleanSlug },
    });

    return updated;
  }

  async publishAdminPage(slug: string, actorId: string, actorEmail: string) {
    const cleanSlug = slugify(slug);
    const existing = await this.prisma.sitePageContent.findUnique({ where: { slug: cleanSlug } });
    if (!existing) {
      throw new NotFoundException(`CMS page "${cleanSlug}" not found.`);
    }

    const published = await this.prisma.sitePageContent.update({
      where: { slug: cleanSlug },
      data: {
        publishedPayload: existing.draftPayload as Prisma.InputJsonValue,
        isPublished: true,
        version: { increment: 1 },
        publishedAt: new Date(),
        updatedById: actorId,
      },
    });

    await this.cache.del(`${CACHE_PAGE_PREFIX}${cleanSlug}`);
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'CMS_PAGE_PUBLISHED',
      targetType: 'SitePageContent',
      targetId: published.id,
      metadata: { slug: cleanSlug, version: published.version },
    });

    return published;
  }

  async listPublicServices() {
    const cached = await this.cache.get(CACHE_SERVICES_KEY);
    if (cached) return cached;

    const services = await this.prisma.service.findMany({
      where: { status: PublishStatus.PUBLISHED, deletedAt: null },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });

    await this.cache.set(CACHE_SERVICES_KEY, services, 300);
    return services;
  }

  async getPublicServiceBySlug(slug: string) {
    const service = await this.prisma.service.findFirst({
      where: { slug: slugify(slug), status: PublishStatus.PUBLISHED, deletedAt: null },
    });
    if (!service) {
      throw new NotFoundException('Service not found.');
    }
    return service;
  }

  async listAdminServices() {
    return this.prisma.service.findMany({
      where: { deletedAt: null },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createService(dto: UpsertServiceDto, actorId: string, actorEmail: string) {
    const slug = slugify(dto.slug || dto.title);
    if (!slug) throw new BadRequestException('Invalid service slug.');

    const existing = await this.prisma.service.findUnique({ where: { slug } });
    if (existing) throw new BadRequestException(`Service slug "${slug}" already exists.`);

    const service = await this.prisma.service.create({
      data: {
        slug,
        title: sanitizePlainText(dto.title),
        subtitle: dto.subtitle ? sanitizePlainText(dto.subtitle) : null,
        description: sanitizePlainText(dto.description),
        deliverables: (dto.deliverables || []).map(sanitizePlainText),
        processSteps: (dto.processSteps || []) as Prisma.InputJsonValue,
        startingPrice: dto.startingPrice ?? null,
        currency: dto.currency || 'USD',
        customQuotation: dto.customQuotation ?? true,
        displayOrder: dto.displayOrder ?? 0,
        status: dto.status || PublishStatus.DRAFT,
        featured: dto.featured ?? false,
        iconName: dto.iconName ? sanitizePlainText(dto.iconName) : null,
      },
    });

    await this.cache.del(CACHE_SERVICES_KEY);
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'SERVICE_CREATED',
      targetType: 'Service',
      targetId: service.id,
      metadata: { slug: service.slug },
    });

    return service;
  }

  async updateService(id: string, dto: Partial<UpsertServiceDto>, actorId: string, actorEmail: string) {
    const existing = await this.prisma.service.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw new NotFoundException('Service not found.');

    const updated = await this.prisma.service.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: sanitizePlainText(dto.title) } : {}),
        ...(dto.slug !== undefined ? { slug: slugify(dto.slug) } : {}),
        ...(dto.subtitle !== undefined ? { subtitle: dto.subtitle ? sanitizePlainText(dto.subtitle) : null } : {}),
        ...(dto.description !== undefined ? { description: sanitizePlainText(dto.description) } : {}),
        ...(dto.deliverables !== undefined ? { deliverables: dto.deliverables.map(sanitizePlainText) } : {}),
        ...(dto.processSteps !== undefined ? { processSteps: dto.processSteps as Prisma.InputJsonValue } : {}),
        ...(dto.startingPrice !== undefined ? { startingPrice: dto.startingPrice } : {}),
        ...(dto.currency !== undefined ? { currency: dto.currency } : {}),
        ...(dto.customQuotation !== undefined ? { customQuotation: dto.customQuotation } : {}),
        ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.featured !== undefined ? { featured: dto.featured } : {}),
        ...(dto.iconName !== undefined ? { iconName: dto.iconName ? sanitizePlainText(dto.iconName) : null } : {}),
      },
    });

    await this.cache.del(CACHE_SERVICES_KEY);
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'SERVICE_UPDATED',
      targetType: 'Service',
      targetId: id,
    });

    return updated;
  }

  async deleteService(id: string, actorId: string, actorEmail: string) {
    const existing = await this.prisma.service.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) throw new NotFoundException('Service not found.');

    await this.prisma.service.update({
      where: { id },
      data: { deletedAt: new Date(), status: PublishStatus.ARCHIVED },
    });

    await this.cache.del(CACHE_SERVICES_KEY);
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'SERVICE_DELETED',
      targetType: 'Service',
      targetId: id,
    });

    return { deleted: true };
  }

  async getDashboardOverview(userPermissions: string[], userId: string, isOwner: boolean) {
    const canSeeAllProjects = isOwner || userPermissions.includes('projects:read_all');
    const canSeeInquiries = isOwner || userPermissions.includes('inquiries:read');
    const canSeeCareers = isOwner || userPermissions.includes('careers:read');
    const canSeeProjectHiring = isOwner || userPermissions.includes('project_hiring:read');
    const canSeeAudit = isOwner || userPermissions.includes('audit_logs:read');

    const [
      activeProjectsCount,
      newInquiriesCount,
      openCareersCount,
      openProjectRolesCount,
      pendingCareerAppsCount,
      pendingProjectAppsCount,
      teamCount,
      recentInquiries,
      activeProjects,
      recentActivity,
    ] = await Promise.all([
      this.prisma.project.count({
        where: {
          deletedAt: null,
          status: { in: ['PLANNING', 'ACTIVE', 'IN_REVIEW'] },
          ...(canSeeAllProjects
            ? {}
            : {
                OR: [{ projectManagerId: userId }, { assignments: { some: { userId } } }],
              }),
        },
      }),
      canSeeInquiries
        ? this.prisma.clientInquiry.count({ where: { deletedAt: null, status: 'NEW' } })
        : Promise.resolve(0),
      canSeeCareers
        ? this.prisma.careerOpening.count({ where: { status: 'PUBLISHED' } })
        : Promise.resolve(0),
      canSeeProjectHiring
        ? this.prisma.projectHiringOpening.count({ where: { status: 'PUBLISHED' } })
        : Promise.resolve(0),
      canSeeCareers
        ? this.prisma.careerApplication.count({ where: { status: { in: ['SUBMITTED', 'REVIEWING'] } } })
        : Promise.resolve(0),
      canSeeProjectHiring
        ? this.prisma.projectHiringApplication.count({ where: { status: { in: ['SUBMITTED', 'REVIEWING'] } } })
        : Promise.resolve(0),
      this.prisma.teamMemberProfile.count({ where: { isActive: true } }),
      canSeeInquiries
        ? this.prisma.clientInquiry.findMany({
            where: { deletedAt: null },
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: {
              id: true,
              referenceCode: true,
              fullName: true,
              company: true,
              projectTitle: true,
              status: true,
              createdAt: true,
            },
          })
        : Promise.resolve([]),
      this.prisma.project.findMany({
        where: {
          deletedAt: null,
          ...(canSeeAllProjects
            ? {}
            : {
                OR: [{ projectManagerId: userId }, { assignments: { some: { userId } } }],
              }),
        },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          status: true,
          isPublic: true,
          updatedAt: true,
        },
      }),
      canSeeAudit
        ? this.prisma.auditLog.findMany({
            orderBy: { createdAt: 'desc' },
            take: 10,
          })
        : Promise.resolve([]),
    ]);

    return {
      metrics: {
        activeProjects: activeProjectsCount,
        newInquiries: canSeeInquiries ? newInquiriesCount : null,
        openCareers: canSeeCareers ? openCareersCount : null,
        openProjectRoles: canSeeProjectHiring ? openProjectRolesCount : null,
        pendingApplications:
          canSeeCareers || canSeeProjectHiring ? pendingCareerAppsCount + pendingProjectAppsCount : null,
        activeTeamMembers: teamCount,
      },
      recentInquiries,
      activeProjects,
      recentActivity,
    };
  }
}
