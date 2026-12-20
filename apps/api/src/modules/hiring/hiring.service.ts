import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ApplicationStatus, Prisma, PublishStatus } from '@prisma/client';
import { AuthUserSummary } from '@vyora/shared-types';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { sanitizePlainText, sanitizeUrlOrNull, slugify } from '../../common/security/sanitize.util';
import {
  ReviewApplicationDto,
  SubmitCareerApplicationDto,
  SubmitProjectHiringApplicationDto,
  UpsertCareerOpeningDto,
  UpsertProjectHiringOpeningDto,
} from './hiring.dto';

@Injectable()
export class HiringService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  // =========================================================================
  // A. PROJECT-BASED HIRING (Strictly separate from Studio Careers)
  // =========================================================================

  async listPublicProjectHiring() {
    return this.prisma.projectHiringOpening.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        slug: true,
        roleTitle: true,
        description: true,
        responsibilities: true,
        requiredSkills: true,
        experienceLevel: true,
        headcount: true,
        durationLabel: true,
        compensation: true,
        workMode: true,
        deadline: true,
        project: {
          select: {
            category: true,
            name: true,
            isPublic: true,
          },
        },
      },
    });
  }

  async submitProjectHiringApplication(openingId: string, dto: SubmitProjectHiringApplicationDto) {
    if (dto.website && dto.website.trim().length > 0) {
      throw new BadRequestException('Spam verification failed.');
    }
    const opening = await this.prisma.projectHiringOpening.findFirst({
      where: { id: openingId, status: PublishStatus.PUBLISHED },
    });
    if (!opening) throw new NotFoundException('Project role opening is not available.');

    const app = await this.prisma.projectHiringApplication.create({
      data: {
        openingId,
        applicantName: sanitizePlainText(dto.applicantName),
        applicantEmail: dto.applicantEmail.trim().toLowerCase(),
        phone: dto.phone ? sanitizePlainText(dto.phone) : null,
        portfolioUrl: sanitizeUrlOrNull(dto.portfolioUrl),
        skills: (dto.skills || []).map(sanitizePlainText),
        availability: sanitizePlainText(dto.availability),
        coverMessage: dto.coverMessage ? sanitizePlainText(dto.coverMessage) : null,
        resumeAssetId: dto.resumeAssetId ?? null,
      },
    });

    await this.notifications.sendEmail({
      to: app.applicantEmail,
      subject: `Project Role Application Received — ${opening.roleTitle}`,
      template: 'project-hiring-acknowledgement',
      heading: 'Project Role Application Received',
      bodyHtml: `<p>Hello ${sanitizePlainText(app.applicantName)},</p><p>VYORA Studio received your application for the project role <strong>${sanitizePlainText(opening.roleTitle)}</strong>.</p>`,
    });

    return {
      applicationId: app.id,
      status: app.status,
      submittedAt: app.createdAt,
    };
  }

  async listAdminProjectHiring() {
    return this.prisma.projectHiringOpening.findMany({
      include: {
        project: { select: { id: true, name: true, status: true } },
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createProjectHiringOpening(dto: UpsertProjectHiringOpeningDto, actor: AuthUserSummary) {
    const project = await this.prisma.project.findFirst({
      where: { id: dto.projectId, deletedAt: null },
    });
    if (!project) throw new NotFoundException('Associated project not found.');

    const baseSlug = slugify(dto.slug || `${dto.roleTitle}-${Date.now().toString().slice(-4)}`);
    const opening = await this.prisma.projectHiringOpening.create({
      data: {
        slug: baseSlug,
        projectId: dto.projectId,
        roleTitle: sanitizePlainText(dto.roleTitle),
        description: sanitizePlainText(dto.description),
        responsibilities: (dto.responsibilities || []).map(sanitizePlainText),
        requiredSkills: (dto.requiredSkills || []).map(sanitizePlainText),
        experienceLevel: sanitizePlainText(dto.experienceLevel),
        headcount: dto.headcount ?? 1,
        durationLabel: sanitizePlainText(dto.durationLabel),
        compensation: sanitizePlainText(dto.compensation),
        workMode: dto.workMode || 'REMOTE',
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        status: dto.status || PublishStatus.DRAFT,
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'PROJECT_HIRING_CREATED',
      targetType: 'ProjectHiringOpening',
      targetId: opening.id,
    });

    return opening;
  }

  async updateProjectHiringOpening(
    id: string,
    dto: Partial<UpsertProjectHiringOpeningDto>,
    actor: AuthUserSummary,
  ) {
    const existing = await this.prisma.projectHiringOpening.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Project hiring opening not found.');

    const updated = await this.prisma.projectHiringOpening.update({
      where: { id },
      data: {
        ...(dto.roleTitle !== undefined ? { roleTitle: sanitizePlainText(dto.roleTitle) } : {}),
        ...(dto.description !== undefined ? { description: sanitizePlainText(dto.description) } : {}),
        ...(dto.responsibilities !== undefined
          ? { responsibilities: dto.responsibilities.map(sanitizePlainText) }
          : {}),
        ...(dto.requiredSkills !== undefined
          ? { requiredSkills: dto.requiredSkills.map(sanitizePlainText) }
          : {}),
        ...(dto.experienceLevel !== undefined
          ? { experienceLevel: sanitizePlainText(dto.experienceLevel) }
          : {}),
        ...(dto.headcount !== undefined ? { headcount: dto.headcount } : {}),
        ...(dto.durationLabel !== undefined
          ? { durationLabel: sanitizePlainText(dto.durationLabel) }
          : {}),
        ...(dto.compensation !== undefined ? { compensation: sanitizePlainText(dto.compensation) } : {}),
        ...(dto.workMode !== undefined ? { workMode: dto.workMode } : {}),
        ...(dto.deadline !== undefined ? { deadline: dto.deadline ? new Date(dto.deadline) : null } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'PROJECT_HIRING_UPDATED',
      targetType: 'ProjectHiringOpening',
      targetId: id,
    });

    return updated;
  }

  async listProjectHiringApplications(openingId?: string, status?: ApplicationStatus) {
    return this.prisma.projectHiringApplication.findMany({
      where: {
        ...(openingId ? { openingId } : {}),
        ...(status ? { status } : {}),
      },
      include: {
        opening: {
          select: { id: true, roleTitle: true, projectId: true, project: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async reviewProjectHiringApplication(id: string, dto: ReviewApplicationDto, actor: AuthUserSummary) {
    const existing = await this.prisma.projectHiringApplication.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Application not found.');

    const updated = await this.prisma.projectHiringApplication.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dto.internalNotes !== undefined
          ? { internalNotes: dto.internalNotes ? sanitizePlainText(dto.internalNotes) : null }
          : {}),
        ...(dto.assignedToProject !== undefined ? { assignedToProject: dto.assignedToProject } : {}),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'PROJECT_HIRING_APPLICATION_REVIEWED',
      targetType: 'ProjectHiringApplication',
      targetId: id,
      metadata: { status: dto.status },
    });

    return updated;
  }

  // =========================================================================
  // B. STUDIO CAREERS (Permanent, Contract, Internships, Freelance)
  // =========================================================================

  async listPublicCareers() {
    return this.prisma.careerOpening.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        slug: true,
        title: true,
        department: true,
        description: true,
        responsibilities: true,
        requiredSkills: true,
        optionalSkills: true,
        experienceLevel: true,
        compensationRange: true,
        jobType: true,
        workMode: true,
        locationText: true,
        vacancies: true,
        deadline: true,
      },
    });
  }

  async getPublicCareerBySlug(slug: string) {
    const job = await this.prisma.careerOpening.findFirst({
      where: { slug: slugify(slug), status: PublishStatus.PUBLISHED },
    });
    if (!job) throw new NotFoundException('Career opening not found.');
    return job;
  }

  async submitCareerApplication(careerId: string, dto: SubmitCareerApplicationDto) {
    if (dto.website && dto.website.trim().length > 0) {
      throw new BadRequestException('Spam verification failed.');
    }
    const career = await this.prisma.careerOpening.findFirst({
      where: { id: careerId, status: PublishStatus.PUBLISHED },
    });
    if (!career) throw new NotFoundException('Career opening is not available.');

    const app = await this.prisma.careerApplication.create({
      data: {
        careerId,
        applicantName: sanitizePlainText(dto.applicantName),
        applicantEmail: dto.applicantEmail.trim().toLowerCase(),
        phone: dto.phone ? sanitizePlainText(dto.phone) : null,
        portfolioUrl: sanitizeUrlOrNull(dto.portfolioUrl),
        linkedinUrl: sanitizeUrlOrNull(dto.linkedinUrl),
        experienceYears: dto.experienceYears ?? null,
        coverLetter: dto.coverLetter ? sanitizePlainText(dto.coverLetter) : null,
        resumeAssetId: dto.resumeAssetId ?? null,
        extraAnswers: (dto.extraAnswers ?? undefined) as Prisma.InputJsonValue | undefined,
      },
    });

    await this.notifications.sendEmail({
      to: app.applicantEmail,
      subject: `Application Received — ${career.title}`,
      template: 'career-acknowledgement',
      heading: 'Thank you for applying to VYORA Studio',
      bodyHtml: `<p>Hello ${sanitizePlainText(app.applicantName)},</p><p>We have received your application for <strong>${sanitizePlainText(career.title)}</strong> (${career.department}). Our team will review your profile carefully.</p>`,
    });

    return {
      applicationId: app.id,
      status: app.status,
      submittedAt: app.createdAt,
    };
  }

  async listAdminCareers() {
    return this.prisma.careerOpening.findMany({
      include: { _count: { select: { applications: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createCareerOpening(dto: UpsertCareerOpeningDto, actor: AuthUserSummary) {
    const slug = slugify(dto.slug || `${dto.title}-${Date.now().toString().slice(-4)}`);
    const opening = await this.prisma.careerOpening.create({
      data: {
        slug,
        title: sanitizePlainText(dto.title),
        department: sanitizePlainText(dto.department),
        description: sanitizePlainText(dto.description),
        responsibilities: (dto.responsibilities || []).map(sanitizePlainText),
        requiredSkills: (dto.requiredSkills || []).map(sanitizePlainText),
        optionalSkills: (dto.optionalSkills || []).map(sanitizePlainText),
        experienceLevel: sanitizePlainText(dto.experienceLevel),
        compensationRange: dto.compensationRange ? sanitizePlainText(dto.compensationRange) : null,
        jobType: dto.jobType || 'FULL_TIME',
        workMode: dto.workMode || 'REMOTE',
        locationText: dto.locationText ? sanitizePlainText(dto.locationText) : null,
        vacancies: dto.vacancies ?? 1,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        formConfig: (dto.formConfig || {}) as Prisma.InputJsonValue,
        status: dto.status || PublishStatus.DRAFT,
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'CAREER_OPENING_CREATED',
      targetType: 'CareerOpening',
      targetId: opening.id,
    });

    return opening;
  }

  async updateCareerOpening(id: string, dto: Partial<UpsertCareerOpeningDto>, actor: AuthUserSummary) {
    const existing = await this.prisma.careerOpening.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Career opening not found.');

    const updated = await this.prisma.careerOpening.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: sanitizePlainText(dto.title) } : {}),
        ...(dto.department !== undefined ? { department: sanitizePlainText(dto.department) } : {}),
        ...(dto.description !== undefined ? { description: sanitizePlainText(dto.description) } : {}),
        ...(dto.responsibilities !== undefined
          ? { responsibilities: dto.responsibilities.map(sanitizePlainText) }
          : {}),
        ...(dto.requiredSkills !== undefined
          ? { requiredSkills: dto.requiredSkills.map(sanitizePlainText) }
          : {}),
        ...(dto.optionalSkills !== undefined
          ? { optionalSkills: dto.optionalSkills.map(sanitizePlainText) }
          : {}),
        ...(dto.experienceLevel !== undefined
          ? { experienceLevel: sanitizePlainText(dto.experienceLevel) }
          : {}),
        ...(dto.compensationRange !== undefined
          ? { compensationRange: dto.compensationRange ? sanitizePlainText(dto.compensationRange) : null }
          : {}),
        ...(dto.jobType !== undefined ? { jobType: dto.jobType } : {}),
        ...(dto.workMode !== undefined ? { workMode: dto.workMode } : {}),
        ...(dto.locationText !== undefined
          ? { locationText: dto.locationText ? sanitizePlainText(dto.locationText) : null }
          : {}),
        ...(dto.vacancies !== undefined ? { vacancies: dto.vacancies } : {}),
        ...(dto.deadline !== undefined ? { deadline: dto.deadline ? new Date(dto.deadline) : null } : {}),
        ...(dto.formConfig !== undefined ? { formConfig: dto.formConfig as Prisma.InputJsonValue } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'CAREER_OPENING_UPDATED',
      targetType: 'CareerOpening',
      targetId: id,
    });

    return updated;
  }

  async listCareerApplications(careerId?: string, status?: ApplicationStatus) {
    return this.prisma.careerApplication.findMany({
      where: {
        ...(careerId ? { careerId } : {}),
        ...(status ? { status } : {}),
      },
      include: {
        career: { select: { id: true, title: true, department: true, jobType: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async reviewCareerApplication(id: string, dto: ReviewApplicationDto, actor: AuthUserSummary) {
    const existing = await this.prisma.careerApplication.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Career application not found.');

    const updated = await this.prisma.careerApplication.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dto.internalNotes !== undefined
          ? { internalNotes: dto.internalNotes ? sanitizePlainText(dto.internalNotes) : null }
          : {}),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'CAREER_APPLICATION_REVIEWED',
      targetType: 'CareerApplication',
      targetId: id,
      metadata: { status: dto.status },
    });

    return updated;
  }

  async exportCareerApplicationsCsv(careerId?: string, actor?: AuthUserSummary): Promise<string> {
    const apps = await this.listCareerApplications(careerId);
    if (actor) {
      await this.audit.record({
        actorId: actor.id,
        actorEmail: actor.email,
        action: 'CAREER_APPLICATIONS_EXPORTED',
        targetType: 'CareerApplication',
        metadata: { count: apps.length, careerId: careerId || 'ALL' },
      });
    }

    const header = ['ID', 'Role', 'Applicant Name', 'Email', 'Portfolio', 'Experience Years', 'Status', 'Submitted At'];
    const escape = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = apps.map((a) =>
      [
        a.id,
        a.career.title,
        a.applicantName,
        a.applicantEmail,
        a.portfolioUrl || '',
        a.experienceYears ?? '',
        a.status,
        a.createdAt.toISOString(),
      ]
        .map(escape)
        .join(','),
    );

    return [header.join(','), ...rows].join('\n');
  }
}
