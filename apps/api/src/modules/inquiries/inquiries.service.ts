import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InquiryStatus, Prisma, ProjectStatus } from '@prisma/client';
import { AuthUserSummary } from '@vyora/shared-types';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  hashToken,
  sanitizePlainText,
  sanitizeUrlOrNull,
  slugify,
} from '../../common/security/sanitize.util';
import {
  AddInquiryNoteDto,
  SubmitContactMessageDto,
  SubmitInquiryDto,
  UpdateInquiryStatusDto,
} from './inquiries.dto';

@Injectable()
export class InquiriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  private generateReferenceCode(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    return `VYR-${year}-${random}`;
  }

  async submitPublicInquiry(dto: SubmitInquiryDto, ipAddress?: string) {
    if (dto.website && dto.website.trim().length > 0) {
      throw new BadRequestException('Spam verification failed.');
    }
    if (!dto.privacyConsent) {
      throw new BadRequestException('Consent to the privacy policy is required.');
    }

    const referenceCode = this.generateReferenceCode();
    const safeLinks = (dto.referenceLinks || [])
      .map((u) => sanitizeUrlOrNull(u))
      .filter((u): u is string => Boolean(u));

    const inquiry = await this.prisma.$transaction(async (tx) => {
      const created = await tx.clientInquiry.create({
        data: {
          referenceCode,
          fullName: sanitizePlainText(dto.fullName),
          email: dto.email.trim().toLowerCase(),
          phone: dto.phone ? sanitizePlainText(dto.phone) : null,
          company: dto.company ? sanitizePlainText(dto.company) : null,
          projectTitle: sanitizePlainText(dto.projectTitle),
          projectCategory: sanitizePlainText(dto.projectCategory),
          projectOverview: sanitizePlainText(dto.projectOverview),
          problemToSolve: sanitizePlainText(dto.problemToSolve),
          projectObjectives: sanitizePlainText(dto.projectObjectives),
          requiredFeatures: (dto.requiredFeatures || []).map(sanitizePlainText),
          preferredTechnologies: (dto.preferredTechnologies || []).map(sanitizePlainText),
          referenceLinks: safeLinks,
          expectedDeliverables: (dto.expectedDeliverables || []).map(sanitizePlainText),
          estimatedBudget: dto.estimatedBudget ?? null,
          currency: dto.currency || 'USD',
          preferredStartDate: dto.preferredStartDate ? new Date(dto.preferredStartDate) : null,
          expectedDeadline: dto.expectedDeadline ? new Date(dto.expectedDeadline) : null,
          attachmentAssetIds: dto.attachmentAssetIds || [],
          additionalNotes: dto.additionalNotes ? sanitizePlainText(dto.additionalNotes) : null,
          privacyConsent: true,
          status: InquiryStatus.NEW,
          ipHash: ipAddress ? hashToken(ipAddress) : null,
        },
      });

      await tx.inquiryTimelineEvent.create({
        data: {
          inquiryId: created.id,
          fromStatus: null,
          toStatus: InquiryStatus.NEW,
          comment: 'Client inquiry submitted via VYORA Studio public platform.',
        },
      });

      return created;
    });

    const emailResult = await this.notifications.sendEmail({
      to: inquiry.email,
      subject: `Inquiry Received (${inquiry.referenceCode})`,
      template: 'inquiry-acknowledgement',
      heading: 'We received your project inquiry.',
      bodyHtml: `
        <p>Hello ${sanitizePlainText(inquiry.fullName)},</p>
        <p>Thank you for reaching out to <strong>VYORA Studio</strong> regarding <strong>${sanitizePlainText(inquiry.projectTitle)}</strong>.</p>
        <p>Your inquiry reference is <strong>${inquiry.referenceCode}</strong>. Please note that submitting an inquiry begins our review process and does not automatically confirm project booking.</p>
      `,
      metadata: { referenceCode: inquiry.referenceCode },
    });

    const settings = await this.prisma.studioSettings.findUnique({ where: { id: 'singleton' } }).catch(() => null);
    if (settings?.contactEmail) {
      await this.notifications.sendEmail({
        to: settings.contactEmail,
        subject: `New Project Inquiry: ${inquiry.projectTitle} (${inquiry.referenceCode})`,
        template: 'inquiry-admin-alert',
        heading: 'New Client Project Inquiry',
        bodyHtml: `<p><strong>${sanitizePlainText(inquiry.fullName)}</strong> submitted inquiry <strong>${inquiry.referenceCode}</strong>.</p>`,
      });
    }

    return {
      referenceCode: inquiry.referenceCode,
      status: inquiry.status,
      createdAt: inquiry.createdAt,
      emailConfirmationSent: emailResult.sent,
    };
  }

  async submitContactMessage(dto: SubmitContactMessageDto, ipAddress?: string) {
    return this.submitPublicInquiry(
      {
        fullName: dto.name,
        email: dto.email,
        projectTitle: `Contact: ${dto.subject}`,
        projectCategory: 'General Contact',
        projectOverview: dto.message,
        problemToSolve: dto.subject,
        projectObjectives: 'General studio communication',
        privacyConsent: dto.privacyConsent,
        website: dto.website,
      },
      ipAddress,
    );
  }

  async listAdminInquiries(params: { status?: InquiryStatus; search?: string; page?: number; limit?: number }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 25));

    const where: Prisma.ClientInquiryWhereInput = {
      deletedAt: null,
      ...(params.status ? { status: params.status } : {}),
      ...(params.search
        ? {
            OR: [
              { referenceCode: { contains: params.search, mode: 'insensitive' } },
              { fullName: { contains: params.search, mode: 'insensitive' } },
              { projectTitle: { contains: params.search, mode: 'insensitive' } },
              { company: { contains: params.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.clientInquiry.findMany({
        where,
        include: {
          assignedManager: { select: { id: true, name: true, email: true } },
          convertedProject: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.clientInquiry.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async getAdminInquiry(id: string) {
    const inquiry = await this.prisma.clientInquiry.findFirst({
      where: { id, deletedAt: null },
      include: {
        assignedManager: { select: { id: true, name: true, email: true } },
        notes: {
          include: { author: { select: { id: true, name: true, email: true } } },
          orderBy: { createdAt: 'desc' },
        },
        timeline: { orderBy: { createdAt: 'desc' } },
        convertedProject: { select: { id: true, name: true, slug: true, status: true } },
        paymentRecords: true,
      },
    });
    if (!inquiry) throw new NotFoundException('Inquiry not found.');
    return inquiry;
  }

  async updateInquiry(id: string, dto: UpdateInquiryStatusDto, actor: AuthUserSummary) {
    const existing = await this.prisma.clientInquiry.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Inquiry not found.');

    const updated = await this.prisma.$transaction(async (tx) => {
      const record = await tx.clientInquiry.update({
        where: { id },
        data: {
          status: dto.status,
          ...(dto.quotedAmount !== undefined ? { quotedAmount: dto.quotedAmount } : {}),
          ...(dto.currency !== undefined ? { currency: dto.currency } : {}),
          ...(dto.assignedManagerId !== undefined ? { assignedManagerId: dto.assignedManagerId } : {}),
        },
      });

      await tx.inquiryTimelineEvent.create({
        data: {
          inquiryId: id,
          actorId: actor.id,
          fromStatus: existing.status,
          toStatus: dto.status,
          comment: dto.comment ? sanitizePlainText(dto.comment) : `Status updated to ${dto.status}`,
        },
      });

      return record;
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'INQUIRY_UPDATED',
      targetType: 'ClientInquiry',
      targetId: id,
      metadata: { fromStatus: existing.status, toStatus: dto.status },
    });

    return updated;
  }

  async addInquiryNote(id: string, dto: AddInquiryNoteDto, actor: AuthUserSummary) {
    const existing = await this.prisma.clientInquiry.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Inquiry not found.');

    const note = await this.prisma.inquiryNote.create({
      data: {
        inquiryId: id,
        authorId: actor.id,
        content: sanitizePlainText(dto.content),
      },
      include: { author: { select: { id: true, name: true, email: true } } },
    });

    return note;
  }

  async convertToProject(id: string, actor: AuthUserSummary) {
    const inquiry = await this.prisma.clientInquiry.findFirst({
      where: { id, deletedAt: null },
      include: { convertedProject: true },
    });
    if (!inquiry) throw new NotFoundException('Inquiry not found.');
    if (inquiry.convertedProject) {
      throw new BadRequestException('Inquiry has already been converted to a project.');
    }
    if (inquiry.status !== InquiryStatus.APPROVED) {
      throw new BadRequestException('Only APPROVED inquiries can be converted into a project.');
    }

    const baseSlug = slugify(inquiry.projectTitle) || `project-${inquiry.referenceCode.toLowerCase()}`;
    const slug = `${baseSlug}-${inquiry.referenceCode.slice(-4).toLowerCase()}`;

    const project = await this.prisma.$transaction(async (tx) => {
      const created = await tx.project.create({
        data: {
          slug,
          name: inquiry.projectTitle,
          clientName: inquiry.company || inquiry.fullName,
          clientPublic: false,
          category: inquiry.projectCategory,
          summary: inquiry.projectOverview.slice(0, 380),
          description: inquiry.projectOverview,
          objectives: inquiry.projectObjectives,
          scope: inquiry.problemToSolve,
          deliverables: inquiry.expectedDeliverables,
          techStack: inquiry.preferredTechnologies,
          budget: inquiry.quotedAmount ?? inquiry.estimatedBudget,
          currency: inquiry.currency,
          startDate: inquiry.preferredStartDate,
          deadline: inquiry.expectedDeadline,
          status: ProjectStatus.PLANNING,
          isPublic: false,
          projectManagerId: inquiry.assignedManagerId ?? actor.id,
          sourceInquiryId: inquiry.id,
        },
      });

      await tx.projectTimelineEvent.create({
        data: {
          projectId: created.id,
          actorId: actor.id,
          eventType: 'CREATED_FROM_INQUIRY',
          message: `Project initialized from approved inquiry ${inquiry.referenceCode}.`,
        },
      });

      await tx.inquiryTimelineEvent.create({
        data: {
          inquiryId: inquiry.id,
          actorId: actor.id,
          fromStatus: inquiry.status,
          toStatus: inquiry.status,
          comment: `Converted into project "${created.name}".`,
        },
      });

      return created;
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'INQUIRY_CONVERTED_TO_PROJECT',
      targetType: 'Project',
      targetId: project.id,
      metadata: { inquiryId: inquiry.id, referenceCode: inquiry.referenceCode },
    });

    return project;
  }

  async deleteInquiry(id: string, actor: AuthUserSummary) {
    const existing = await this.prisma.clientInquiry.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new NotFoundException('Inquiry not found.');

    await this.prisma.clientInquiry.update({
      where: { id },
      data: { deletedAt: new Date(), status: InquiryStatus.ARCHIVED },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'INQUIRY_DELETED',
      targetType: 'ClientInquiry',
      targetId: id,
    });

    return { deleted: true };
  }
}
