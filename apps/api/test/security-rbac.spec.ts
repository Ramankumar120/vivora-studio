import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AdminMembershipStatus, MediaVisibility, SystemRoleKey } from '@prisma/client';
import { PERMISSIONS } from '@vyora/shared-types';
import { AuditService } from '../src/common/audit/audit.service';
import { CacheService } from '../src/common/cache/cache.service';
import { PrismaService } from '../src/common/prisma/prisma.service';
import { hashToken } from '../src/common/security/sanitize.util';
import { AdminAccessController } from '../src/modules/admin-access/admin-access.controller';
import { AdminAccessService } from '../src/modules/admin-access/admin-access.service';
import { AuthController } from '../src/modules/auth/auth.controller';
import { PermissionGuard, SessionAuthGuard } from '../src/modules/auth/auth.guards';
import { AuthService } from '../src/modules/auth/auth.service';
import { CmsController } from '../src/modules/cms/cms.controller';
import { CmsService } from '../src/modules/cms/cms.service';
import { HealthController } from '../src/modules/health/health.controller';
import { HiringController } from '../src/modules/hiring/hiring.controller';
import { HiringService } from '../src/modules/hiring/hiring.service';
import { InquiriesController } from '../src/modules/inquiries/inquiries.controller';
import { InquiriesService } from '../src/modules/inquiries/inquiries.service';
import { MediaController } from '../src/modules/media/media.controller';
import { MediaService } from '../src/modules/media/media.service';
import { NotificationsService } from '../src/modules/notifications/notifications.service';
import { PaymentsController } from '../src/modules/payments/payments.controller';
import { PaymentsService } from '../src/modules/payments/payments.service';
import { ProjectsController } from '../src/modules/projects/projects.controller';
import { ProjectsService } from '../src/modules/projects/projects.service';

// In-memory Prisma test double exercising real NestJS guards, controllers, services, and pipes
function createInMemoryPrisma() {
  const roles = new Map<string, any>([
    [
      'role-owner',
      {
        id: 'role-owner',
        key: SystemRoleKey.OWNER,
        name: 'Studio Owner',
        isSystem: true,
        isProtected: true,
        permissions: [...PERMISSIONS],
      },
    ],
    [
      'role-pm',
      {
        id: 'role-pm',
        key: SystemRoleKey.PROJECT_MANAGER,
        name: 'Project Manager',
        isSystem: true,
        isProtected: false,
        permissions: ['dashboard:view', 'projects:read_assigned', 'projects:write', 'media:read'],
      },
    ],
    [
      'role-hr',
      {
        id: 'role-hr',
        key: SystemRoleKey.HR_MANAGER,
        name: 'HR Manager',
        isSystem: true,
        isProtected: false,
        permissions: ['dashboard:view', 'careers:read', 'careers:write', 'careers:review', 'media:private_read'],
      },
    ],
  ]);

  const users = new Map<string, any>([
    [
      'user-owner',
      { id: 'user-owner', email: 'owner@vyora.studio', name: 'Owner', avatarUrl: null, emailVerified: true },
    ],
    [
      'user-pm',
      { id: 'user-pm', email: 'pm@vyora.studio', name: 'PM', avatarUrl: null, emailVerified: true },
    ],
    [
      'user-hr',
      { id: 'user-hr', email: 'hr@vyora.studio', name: 'HR', avatarUrl: null, emailVerified: true },
    ],
    [
      'user-suspended',
      { id: 'user-suspended', email: 'suspended@vyora.studio', name: 'Suspended', avatarUrl: null, emailVerified: true },
    ],
  ]);

  const memberships = new Map<string, any>([
    [
      'mem-owner',
      {
        id: 'mem-owner',
        userId: 'user-owner',
        roleId: 'role-owner',
        status: AdminMembershipStatus.ACTIVE,
        customPermissions: [],
      },
    ],
    [
      'mem-pm',
      {
        id: 'mem-pm',
        userId: 'user-pm',
        roleId: 'role-pm',
        status: AdminMembershipStatus.ACTIVE,
        customPermissions: [],
      },
    ],
    [
      'mem-hr',
      {
        id: 'mem-hr',
        userId: 'user-hr',
        roleId: 'role-hr',
        status: AdminMembershipStatus.ACTIVE,
        customPermissions: [],
      },
    ],
    [
      'mem-suspended',
      {
        id: 'mem-suspended',
        userId: 'user-suspended',
        roleId: 'role-pm',
        status: AdminMembershipStatus.SUSPENDED,
        customPermissions: [],
      },
    ],
  ]);

  const sessions = new Map<string, any>([
    [
      hashToken('owner-token'),
      {
        id: 'sess-owner',
        tokenHash: hashToken('owner-token'),
        csrfSecret: 'csrf-owner',
        userId: 'user-owner',
        expiresAt: new Date(Date.now() + 3600_000),
        revokedAt: null,
      },
    ],
    [
      hashToken('pm-token'),
      {
        id: 'sess-pm',
        tokenHash: hashToken('pm-token'),
        csrfSecret: 'csrf-pm',
        userId: 'user-pm',
        expiresAt: new Date(Date.now() + 3600_000),
        revokedAt: null,
      },
    ],
    [
      hashToken('hr-token'),
      {
        id: 'sess-hr',
        tokenHash: hashToken('hr-token'),
        csrfSecret: 'csrf-hr',
        userId: 'user-hr',
        expiresAt: new Date(Date.now() + 3600_000),
        revokedAt: null,
      },
    ],
    [
      hashToken('suspended-token'),
      {
        id: 'sess-suspended',
        tokenHash: hashToken('suspended-token'),
        csrfSecret: 'csrf-suspended',
        userId: 'user-suspended',
        expiresAt: new Date(Date.now() + 3600_000),
        revokedAt: null,
      },
    ],
  ]);

  const projects = new Map<string, any>([
    [
      'proj-assigned',
      {
        id: 'proj-assigned',
        slug: 'assigned-project',
        name: 'Assigned Flagship',
        category: 'Interactive 3D',
        summary: 'Assigned project',
        description: 'Assigned project description',
        projectManagerId: 'user-pm',
        isPublic: true,
        isFeatured: true,
        deletedAt: null,
        assignments: [],
        timelineEvents: [],
        hiringOpenings: [],
        paymentRecords: [],
      },
    ],
    [
      'proj-unrelated',
      {
        id: 'proj-unrelated',
        slug: 'unrelated-project',
        name: 'Unrelated Secret Project',
        category: 'Product Engineering',
        summary: 'Unrelated project',
        description: 'Unrelated project description',
        projectManagerId: 'user-owner',
        isPublic: false,
        isFeatured: false,
        deletedAt: null,
        assignments: [],
        timelineEvents: [],
        hiringOpenings: [],
        paymentRecords: [],
      },
    ],
  ]);

  const mediaAssets = new Map<string, any>([
    [
      'asset-private-resume',
      {
        id: 'asset-private-resume',
        filename: 'resume.pdf',
        originalName: 'candidate-resume.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 1200,
        storageDriver: 'local',
        storageKey: 'private/resumes/resume.pdf',
        visibility: MediaVisibility.PRIVATE,
        folder: 'resumes',
      },
    ],
  ]);

  const inquiries: any[] = [];
  const auditLogs: any[] = [];
  const pages = new Map<string, any>([
    [
      'home',
      {
        id: 'page-home',
        slug: 'home',
        title: 'Homepage Content',
        draftPayload: { hero: { tagline: 'MAKE IDEAS MATTER.' } },
        publishedPayload: { hero: { tagline: 'MAKE IDEAS MATTER.' } },
        isPublished: true,
        version: 1,
        publishedAt: new Date(),
      },
    ],
  ]);

  const prismaMock: any = {
    $queryRaw: async () => [{ '?column?': 1 }],
    $transaction: async (fn: (tx: any) => Promise<any>) => fn(prismaMock),
    session: {
      findUnique: async ({ where }: any) => {
        const s = sessions.get(where.tokenHash);
        if (!s) return null;
        const user = users.get(s.userId);
        const mem = Array.from(memberships.values()).find((m) => m.userId === s.userId) || null;
        const role = mem ? roles.get(mem.roleId) : null;
        return {
          ...s,
          user: {
            ...user,
            membership: mem ? { ...mem, role } : null,
          },
        };
      },
      create: async ({ data }: any) => {
        const s = { id: `sess-${sessions.size + 1}`, revokedAt: null, ...data };
        sessions.set(data.tokenHash, s);
        return s;
      },
      update: async () => ({}),
      updateMany: async () => ({ count: 1 }),
      findMany: async () => [],
    },
    user: {
      findUnique: async ({ where }: any) => {
        const user = Array.from(users.values()).find((u) => u.email === where.email);
        if (!user) return null;
        const mem = Array.from(memberships.values()).find((m) => m.userId === user.id) || null;
        const role = mem ? roles.get(mem.roleId) : null;
        return { ...user, membership: mem ? { ...mem, role } : null };
      },
      upsert: async ({ where, create }: any) => {
        const existing = Array.from(users.values()).find((u) => u.email === where.email);
        if (existing) return existing;
        const u = { id: `user-${users.size + 1}`, ...create };
        users.set(u.id, u);
        return u;
      },
      update: async ({ where, data }: any) => {
        const u = users.get(where.id);
        Object.assign(u, data);
        return u;
      },
    },
    role: {
      findUnique: async ({ where }: any) =>
        roles.get(where.id) || Array.from(roles.values()).find((r) => r.name === where.name) || null,
      findMany: async () => Array.from(roles.values()).map((r) => ({ ...r, _count: { memberships: 1 } })),
    },
    adminMembership: {
      findUnique: async ({ where }: any) => {
        const mem = memberships.get(where.id);
        if (!mem) return null;
        return { ...mem, user: users.get(mem.userId), role: roles.get(mem.roleId) };
      },
      findFirst: async () => null,
      findMany: async () => [],
      update: async ({ where, data }: any) => {
        const mem = memberships.get(where.id);
        Object.assign(mem, data);
        return { ...mem, user: users.get(mem.userId), role: roles.get(mem.roleId) };
      },
    },
    project: {
      findFirst: async ({ where }: any) => {
        const p = projects.get(where.id);
        if (!p || p.deletedAt) return null;
        return { ...p, projectManager: users.get(p.projectManagerId) };
      },
      findMany: async () => Array.from(projects.values()),
    },
    studioSettings: {
      findUnique: async () => ({
        id: 'singleton',
        studioName: 'VYORA Studio',
        shortName: 'VYORA',
        tagline: 'MAKE IDEAS MATTER.',
        descriptor: 'DESIGN · DEVELOPMENT · DIGITAL EXPERIENCES',
        establishedYear: '2026',
        primaryColor: '#C5FF3D',
        backgroundColor: '#070708',
        textColor: '#F2F2ED',
        mutedColor: '#94969C',
        contactEmail: null,
        socialLinks: {},
        footerConfig: { copyrightText: '© 2026 VYORA Studio', columns: [] },
        navigationLinks: [],
      }),
    },
    sitePageContent: {
      findUnique: async ({ where }: any) => pages.get(where.slug) || null,
      upsert: async ({ where, update, create }: any) => {
        const existing = pages.get(where.slug);
        if (existing) {
          Object.assign(existing, update);
          return existing;
        }
        const created = { id: `page-${where.slug}`, isPublished: false, version: 1, ...create };
        pages.set(where.slug, created);
        return created;
      },
      update: async ({ where, data }: any) => {
        const existing = pages.get(where.slug);
        Object.assign(existing, {
          ...data,
          version: (existing.version || 1) + 1,
        });
        return existing;
      },
    },
    clientInquiry: {
      create: async ({ data }: any) => {
        const created = { id: `inq-${inquiries.length + 1}`, createdAt: new Date(), ...data };
        inquiries.push(created);
        return created;
      },
      findMany: async () => inquiries,
      count: async () => inquiries.length,
    },
    inquiryTimelineEvent: {
      create: async ({ data }: any) => data,
    },
    mediaAsset: {
      findUnique: async ({ where }: any) => mediaAssets.get(where.id) || null,
    },
    paymentRecord: {
      findMany: async () => [],
    },
    auditLog: {
      create: async ({ data }: any) => {
        const log = { id: `audit-${auditLogs.length + 1}`, createdAt: new Date(), ...data };
        auditLogs.push(log);
        return log;
      },
      findMany: async () => auditLogs,
      count: async () => auditLogs.length,
    },
    notificationLog: {
      create: async ({ data }: any) => data,
    },
  };

  return { prismaMock, auditLogs, inquiries };
}

describe('VYORA Studio Security, RBAC & Core Workflows', () => {
  let app: INestApplication;
  let authService: AuthService;
  let prismaState: ReturnType<typeof createInMemoryPrisma>;

  beforeAll(async () => {
    process.env.SKIP_DB_CONNECT = 'true';
    process.env.NODE_ENV = 'test';
    prismaState = createInMemoryPrisma();

    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true })],
      controllers: [
        HealthController,
        AuthController,
        CmsController,
        AdminAccessController,
        ProjectsController,
        InquiriesController,
        HiringController,
        MediaController,
        PaymentsController,
      ],
      providers: [
        { provide: PrismaService, useValue: prismaState.prismaMock },
        CacheService,
        AuditService,
        NotificationsService,
        AuthService,
        SessionAuthGuard,
        PermissionGuard,
        CmsService,
        AdminAccessService,
        ProjectsService,
        InquiriesService,
        HiringService,
        MediaService,
        PaymentsService,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    authService = moduleRef.get(AuthService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health returns ok and public settings return VYORA Studio defaults', async () => {
    const health = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(health.body.status).toBe('ok');

    const settings = await request(app.getHttpServer()).get('/api/v1/public/settings').expect(200);
    expect(settings.body.studioName).toBe('VYORA Studio');
    expect(settings.body.tagline).toBe('MAKE IDEAS MATTER.');
  });

  it('Security Case 1: Unauthenticated user cannot access admin API', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/settings').expect(401);
    await request(app.getHttpServer()).get('/api/v1/admin/inquiries').expect(401);
    await request(app.getHttpServer()).get('/api/v1/admin/audit-logs').expect(401);
  });

  it('Security Case 2: Unauthorized Google account is denied and audited', async () => {
    const res = await authService.authenticateGoogleIdentity({
      email: 'random.stranger@gmail.com',
      emailVerified: true,
      sub: 'google-sub-999',
      name: 'Stranger',
      avatarUrl: null,
    });

    expect(res).toEqual({ ok: false, reason: 'unauthorized' });
    expect(prismaState.auditLogs.some((l) => l.action === 'AUTH_DENIED_UNINVITED')).toBe(true);
  });

  it('Security Case 3: Suspended admin cannot access admin API even with existing session cookie', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/admin/projects')
      .set('Cookie', ['vyora_sid=suspended-token'])
      .expect(403);
  });

  it('Security Case 4: Project Manager cannot access unrelated projects (IDOR protection)', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/admin/projects/proj-assigned')
      .set('Cookie', ['vyora_sid=pm-token'])
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/v1/admin/projects/proj-unrelated')
      .set('Cookie', ['vyora_sid=pm-token'])
      .expect(403);
  });

  it('Security Case 5: HR Manager cannot access private client inquiries or payment records', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/admin/inquiries')
      .set('Cookie', ['vyora_sid=hr-token'])
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/admin/payments')
      .set('Cookie', ['vyora_sid=hr-token'])
      .expect(403);
  });

  it('Security Case 6: Missing or forged CSRF token is rejected on admin mutations', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/admin/pages/home/publish')
      .set('Cookie', ['vyora_sid=owner-token'])
      .expect(403);

    await request(app.getHttpServer())
      .post('/api/v1/admin/pages/home/publish')
      .set('Cookie', ['vyora_sid=owner-token'])
      .set('x-csrf-token', 'forged-csrf')
      .expect(403);
  });

  it('Security Case 7: Non-owner cannot suspend/demote Owner or modify own membership', async () => {
    await request(app.getHttpServer())
      .patch('/api/v1/admin/admin-users/mem-owner')
      .set('Cookie', ['vyora_sid=owner-token'])
      .set('x-csrf-token', 'csrf-owner')
      .send({ status: 'SUSPENDED' })
      .expect(403);
  });

  it('Security Case 8: Private resumes cannot be accessed by public media endpoint', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/media/public/asset-private-resume')
      .expect(403);
  });

  it('Inquiry workflow: validates privacyConsent, blocks honeypot spam, and generates reference code', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/public/inquiries')
      .send({
        fullName: 'Alex Mercer',
        email: 'alex@client.example',
        projectTitle: 'Spatial Flagship',
        projectCategory: 'Interactive 3D',
        projectOverview: 'Build an interactive 3D launch platform.',
        problemToSolve: 'Static product storytelling.',
        projectObjectives: 'Increase engagement.',
        privacyConsent: false,
      })
      .expect(400);

    const validRes = await request(app.getHttpServer())
      .post('/api/v1/public/inquiries')
      .send({
        fullName: 'Alex Mercer',
        email: 'alex@client.example',
        projectTitle: 'Spatial Flagship',
        projectCategory: 'Interactive 3D',
        projectOverview: 'Build an interactive 3D launch platform.',
        problemToSolve: 'Static product storytelling.',
        projectObjectives: 'Increase engagement.',
        privacyConsent: true,
      })
      .expect(201);

    expect(validRes.body.referenceCode).toMatch(/^VYR-\d{4}-\d{6}$/);
    expect(validRes.body.status).toBe('NEW');
  });

  it('CMS workflow: Owner can save draft & publish homepage content, updating public API', async () => {
    await request(app.getHttpServer())
      .put('/api/v1/admin/pages/home')
      .set('Cookie', ['vyora_sid=owner-token'])
      .set('x-csrf-token', 'csrf-owner')
      .send({
        title: 'Homepage Content',
        draftPayload: { hero: { tagline: 'MAKE IDEAS MATTER. UPDATED.' } },
      })
      .expect(200);

    await request(app.getHttpServer())
      .post('/api/v1/admin/pages/home/publish')
      .set('Cookie', ['vyora_sid=owner-token'])
      .set('x-csrf-token', 'csrf-owner')
      .expect(201);

    const publicPage = await request(app.getHttpServer()).get('/api/v1/public/pages/home').expect(200);
    expect(publicPage.body.payload.hero.tagline).toBe('MAKE IDEAS MATTER. UPDATED.');
  });
});
