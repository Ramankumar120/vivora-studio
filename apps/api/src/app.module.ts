import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './common/prisma/prisma.module';
import { CacheModule } from './common/cache/cache.module';
import { RedisThrottlerStorage } from './common/cache/redis-throttler.storage';
import { AuditModule } from './common/audit/audit.module';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { MediaModule } from './modules/media/media.module';
import { CmsModule } from './modules/cms/cms.module';
import { AdminAccessModule } from './modules/admin-access/admin-access.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { TeamModule } from './modules/team/team.module';
import { InquiriesModule } from './modules/inquiries/inquiries.module';
import { HiringModule } from './modules/hiring/hiring.module';
import { PaymentsModule } from './modules/payments/payments.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    ThrottlerModule.forRootAsync({
      imports: [CacheModule],
      inject: [ConfigService, RedisThrottlerStorage],
      useFactory: (_config: ConfigService, storage: RedisThrottlerStorage) => ({
        throttlers: [
          {
            ttl: 60000,
            limit: 600,
          },
        ],
        skipIf: (ctx) => {
          const req = ctx.switchToHttp().getRequest<{ url?: string }>();
          return Boolean(req?.url && req.url.includes('/health'));
        },
        storage,
      }),
    }),
    PrismaModule,
    CacheModule,
    AuditModule,
    NotificationsModule,
    HealthModule,
    AuthModule,
    MediaModule,
    CmsModule,
    AdminAccessModule,
    ProjectsModule,
    TeamModule,
    InquiriesModule,
    HiringModule,
    PaymentsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
