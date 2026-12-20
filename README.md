# VYORA Studio

**VYORA® — Independent Digital Creative Studio**  
`DESIGN · DEVELOPMENT · DIGITAL EXPERIENCES`  
`MAKE IDEAS MATTER.` · `EST. 2026`

A full-stack creative digital studio web platform and integrated Role-Based Admin Control Panel built in TypeScript with React, Vite, Tailwind CSS, Three.js / React Three Fiber, GSAP, Lenis, NestJS, Prisma, PostgreSQL, and Redis.

## Local Development Commands

```bash
# 1. Start PostgreSQL, Redis, and MinIO
docker compose up -d

# 2. Configure environment variables
cp .env.example .env

# 3. Install dependencies & generate Prisma Client
npm install
npm run prisma:generate

# 4. Run database migrations & seed initial VYORA Studio data
npm run prisma:migrate
npm run prisma:seed

# 5. Bootstrap the Studio Owner (using OWNER_EMAIL in .env)
npm run bootstrap:owner

# 6. Start API (:4000) and Web (:5173) concurrently
npm run dev
```

## Build & Test Commands

```bash
npm run build
npm run test
npm run lint
```

## Documentation
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Deployment & Operations Guide](docs/DEPLOYMENT.md)
