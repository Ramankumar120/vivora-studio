import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../../common/prisma/prisma.service';
import { sanitizePlainText } from '../../common/security/sanitize.util';

export interface BrandedEmailPayload {
  to: string;
  subject: string;
  template: string;
  heading: string;
  bodyHtml: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const host = this.config.get<string>('SMTP_HOST');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');
    if (host && user && pass) {
      const port = Number(this.config.get<string>('SMTP_PORT') || '587');
      const secure = this.config.get<string>('SMTP_SECURE') === 'true';
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
    }
  }

  isEmailConfigured(): boolean {
    return this.transporter !== null;
  }

  private renderBrandedHtml(studioName: string, tagline: string, heading: string, bodyHtml: string): string {
    return `
      <div style="background:#070708;color:#F2F2ED;font-family:Inter,Arial,sans-serif;padding:40px 24px;">
        <div style="max-width:600px;margin:0 auto;border:1px solid #222429;background:#101113;padding:32px;">
          <div style="font-size:12px;letter-spacing:0.24em;color:#C5FF3D;text-transform:uppercase;margin-bottom:8px;">
            ${sanitizePlainText(studioName)}
          </div>
          <div style="font-size:11px;letter-spacing:0.16em;color:#94969C;margin-bottom:28px;">
            ${sanitizePlainText(tagline)}
          </div>
          <h1 style="font-size:22px;font-weight:600;margin:0 0 16px;color:#F2F2ED;">
            ${sanitizePlainText(heading)}
          </h1>
          <div style="font-size:14px;line-height:1.7;color:#D4D6DC;">
            ${bodyHtml}
          </div>
          <hr style="border:none;border-top:1px solid #222429;margin:28px 0;" />
          <div style="font-size:11px;color:#72757C;">
            ${sanitizePlainText(studioName)} · DESIGN · DEVELOPMENT · DIGITAL EXPERIENCES
          </div>
        </div>
      </div>
    `;
  }

  async sendEmail(payload: BrandedEmailPayload): Promise<{ sent: boolean; reason?: string }> {
    const settings = await this.prisma.studioSettings.findUnique({ where: { id: 'singleton' } }).catch(() => null);
    const studioName = settings?.studioName || 'VYORA Studio';
    const tagline = settings?.tagline || 'MAKE IDEAS MATTER.';

    if (!this.transporter) {
      await this.prisma.notificationLog
        .create({
          data: {
            channel: 'email',
            recipient: payload.to,
            subject: payload.subject,
            template: payload.template,
            status: 'SKIPPED_NOT_CONFIGURED',
            error: 'SMTP credentials are not configured.',
            metadata: (payload.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
          },
        })
        .catch(() => undefined);

      this.logger.warn(
        `Email "${payload.template}" to ${payload.to} skipped: SMTP credentials not configured.`,
      );
      return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
    }

    const from = this.config.get<string>('EMAIL_FROM') || `${studioName} <no-reply@vyora.studio>`;
    const html = this.renderBrandedHtml(studioName, tagline, payload.heading, payload.bodyHtml);

    try {
      await this.transporter.sendMail({
        from,
        to: payload.to,
        subject: `${studioName} — ${payload.subject}`,
        html,
      });

      await this.prisma.notificationLog.create({
        data: {
          channel: 'email',
          recipient: payload.to,
          subject: payload.subject,
          template: payload.template,
          status: 'SENT',
          metadata: (payload.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
        },
      });
      return { sent: true };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown email error';
      await this.prisma.notificationLog
        .create({
          data: {
            channel: 'email',
            recipient: payload.to,
            subject: payload.subject,
            template: payload.template,
            status: 'FAILED',
            error: msg,
            metadata: (payload.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
          },
        })
        .catch(() => undefined);
      this.logger.error(`Failed sending email "${payload.template}" to ${payload.to}: ${msg}`);
      return { sent: false, reason: msg };
    }
  }
}
