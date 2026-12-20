import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus } from '@prisma/client';
import { AuthUserSummary } from '@vyora/shared-types';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { sanitizePlainText } from '../../common/security/sanitize.util';

export class CreatePaymentRecordDto {
  @IsOptional() @IsString() projectId?: string;
  @IsOptional() @IsString() inquiryId?: string;
  @IsString() @MaxLength(160) milestoneTitle!: string;
  @IsNumber() @Min(0.01) amount!: number;
  @IsOptional() @IsString() @MaxLength(10) currency?: string;
  @IsOptional() @IsDateString() dueDate?: string | null;
  @IsOptional() @IsString() @MaxLength(1000) notes?: string;
}

export class UpdatePaymentStatusDto {
  @IsEnum(PaymentStatus) status!: PaymentStatus;
  @IsOptional() @IsString() @MaxLength(160) transactionRef?: string;
  @IsOptional() @IsString() @MaxLength(60) provider?: string;
  @IsOptional() @IsString() @MaxLength(1000) notes?: string;
}

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  getGatewayStatus() {
    const enabled = this.config.get<string>('PAYMENTS_ENABLED') === 'true';
    const hasStripe = Boolean(this.config.get<string>('STRIPE_SECRET_KEY'));
    return {
      paymentsGatewayEnabled: enabled && hasStripe,
      provider: enabled && hasStripe ? 'stripe' : null,
      note:
        enabled && hasStripe
          ? 'Payment gateway configured.'
          : 'Online payment gateway is disabled until Owner configures PAYMENTS_ENABLED=true and provider credentials.',
    };
  }

  async listRecords(projectId?: string, inquiryId?: string) {
    return this.prisma.paymentRecord.findMany({
      where: {
        ...(projectId ? { projectId } : {}),
        ...(inquiryId ? { inquiryId } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
        inquiry: { select: { id: true, referenceCode: true, projectTitle: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createRecord(dto: CreatePaymentRecordDto, actor: AuthUserSummary) {
    if (!dto.projectId && !dto.inquiryId) {
      throw new BadRequestException('Either projectId or inquiryId is required.');
    }

    const invoiceRef = `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const record = await this.prisma.paymentRecord.create({
      data: {
        projectId: dto.projectId ?? null,
        inquiryId: dto.inquiryId ?? null,
        milestoneTitle: sanitizePlainText(dto.milestoneTitle),
        invoiceRef,
        amount: dto.amount,
        currency: dto.currency || 'USD',
        status: PaymentStatus.PENDING,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        notes: dto.notes ? sanitizePlainText(dto.notes) : null,
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'PAYMENT_MILESTONE_CREATED',
      targetType: 'PaymentRecord',
      targetId: record.id,
      metadata: { invoiceRef, amount: dto.amount, currency: record.currency },
    });

    return record;
  }

  async updateStatus(id: string, dto: UpdatePaymentStatusDto, actor: AuthUserSummary) {
    const existing = await this.prisma.paymentRecord.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Payment record not found.');

    if (dto.status === PaymentStatus.PAID && !dto.transactionRef) {
      throw new BadRequestException(
        'Cannot mark payment as PAID without a verified transaction or bank reference.',
      );
    }

    const updated = await this.prisma.paymentRecord.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dto.transactionRef ? { transactionRef: sanitizePlainText(dto.transactionRef) } : {}),
        ...(dto.provider ? { provider: sanitizePlainText(dto.provider) } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes ? sanitizePlainText(dto.notes) : null } : {}),
        ...(dto.status === PaymentStatus.PAID ? { paidAt: new Date() } : {}),
      },
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'PAYMENT_STATUS_UPDATED',
      targetType: 'PaymentRecord',
      targetId: id,
      metadata: { status: dto.status, transactionRef: updated.transactionRef },
    });

    return updated;
  }
}
