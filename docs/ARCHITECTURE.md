# VYORA Studio — System Architecture

## Overview

VYORA Studio is built as a **TypeScript-first modular monolith** unifying the public creative studio showcase and the private Admin Control Panel inside a single domain and application.

```
vyora-studio/
  apps/
    web/          # React + Vite + TypeScript + Tailwind + Three.js/R3F + GSAP + Lenis
    api/          # NestJS + Prisma + PostgreSQL + Redis + Google OAuth + S3/Local Storage
  packages/
    shared-types/ # Shared RBAC permissions, role keys, brand defaults, DTO contracts
  infra/
    docker/       # Production Dockerfiles & Nginx reverse proxy
  docs/           # Architecture & deployment documentation
```

## Data Store Boundaries & Tradeoffs

1. **PostgreSQL (Primary Relational Store via Prisma)**
   - Stores Users, Roles, AdminMemberships, Sessions, StudioSettings, SitePageContent (draft + published JSON), Services, Projects, Assignments, Inquiries, Hiring Openings, Applications, MediaAsset metadata, PaymentRecords, NotificationLogs, and AuditLogs.
   - Tradeoff: Keeping structured CMS payloads in `SitePageContent` JSON columns alongside relational entities avoids schema migrations for minor copy edits while retaining strong relational integrity for projects, inquiries, and RBAC.

2. **Redis (Cache & Rate-Limiting Store with Dev Memory Fallback)**
   - Caches public settings, published CMS pages, services, public projects, and public team profiles with immediate invalidation on admin save/publish.
   - Automatically degrades to an in-memory TTL store if Redis is unreachable during local development.

3. **Object Storage (Local Filesystem in Dev / S3-Compatible in Production)**
   - Binary files (images, videos, resumes, inquiry RFPs) are never stored in PostgreSQL.
   - Assets are split into `PUBLIC` (`/api/v1/media/public/:id`) and `PRIVATE` (`/api/v1/admin/media/private/:id` requiring `media:private_read` permission).

## Security Architecture

- **Google OAuth + Server Sessions**: No admin password form exists. Google ID tokens are verified on the backend (`google-auth-library`), `email_verified` is enforced, and an active `AdminMembership` record is required.
- **First Owner Bootstrap**: Admin access is never auto-granted to the first visitor. The Owner is created only via `npm run bootstrap:owner` with `OWNER_EMAIL`.
- **HttpOnly Cookies + CSRF**: `vyora_sid` is `HttpOnly`, `SameSite=Lax`, and `Secure` in production. Mutating admin requests verify `x-csrf-token` against the session's `csrfSecret` using constant-time comparison.
- **Real Backend RBAC**: Every admin controller endpoint enforces `SessionAuthGuard` + `PermissionGuard` + `@RequirePermissions(...)`. Project visibility for `PROJECT_MANAGER` / developers without `projects:read_all` is scoped to assigned projects to prevent IDOR.
- **Protected Owner & Anti-Escalation**: Non-owners cannot promote to Owner, grant permissions they do not hold, edit their own permissions, or suspend/demote an Owner.
