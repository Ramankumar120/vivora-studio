# VYORA Studio — Deployment & Operations Guide

## 1. Prerequisites
- Node.js >= 20, npm >= 10
- Docker Desktop (with Kubernetes enabled if deploying to local K8s)
- Google Cloud OAuth 2.0 Client (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, authorized redirect URI)
- S3-compatible bucket (MinIO included for local/K8s; AWS S3 / Cloudflare R2 / GCS recommended for cloud production)
- SMTP credentials for transactional email (optional until configured)

## 2. Environment Variables
Copy `.env.example` to `.env` and configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OWNER_EMAIL`, strong `SESSION_SECRET` & `CSRF_SECRET`, and optional SMTP/payment credentials.

## 3. Production Docker Compose Deployment

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Bootstrap the Studio Owner on first deploy:

```bash
docker compose -f docker-compose.prod.yml exec -e OWNER_EMAIL="owner@yourdomain.com" api node apps/api/dist/scripts/bootstrap-owner.js
```

## 4. Kubernetes Deployment (High-Availability & Autoscaling)

Kubernetes manifests live under `infra/k8s/`:
- `namespace.yaml` (`vyora-studio`)
- `configmap.yaml` & `secrets.example.yaml`
- `postgres.yaml` (PostgreSQL 16 `StatefulSet` + PVC, `max_connections=200`)
- `redis.yaml` (Redis 7 with `maxmemory 256mb` + `allkeys-lru` for shared caching & distributed rate limiting)
- `minio.yaml` (S3-compatible media storage + automatic bucket initialization Job)
- `migration-job.yaml` (`prisma migrate deploy` + idempotent `seed.js` executed once before/alongside rollout)
- `api.yaml` (Minimum 2 replicas, zero-downtime `RollingUpdate`, `preStop` connection draining, `PodDisruptionBudget`, `HorizontalPodAutoscaler` scaling 2–10 pods on CPU/memory)
- `web.yaml` (Nginx with `keepalive 64` upstream pooling, `PodDisruptionBudget`, `HorizontalPodAutoscaler` scaling 2–8 pods, `LoadBalancer` on port `8088`)
- `ingress.yaml` (NGINX Ingress Controller route rules)

### Build Images & Deploy to Local Kubernetes (`docker-desktop`)

```bash
docker build -f infra/docker/Dockerfile.api -t vyora-studio-api:latest .
docker build -f infra/docker/Dockerfile.web -t vyora-studio-web:latest .

kubectl apply -f infra/k8s/namespace.yaml
# Create secret vyora-secrets in namespace vyora-studio (see infra/k8s/secrets.example.yaml)
kubectl apply -k infra/k8s
```

### Bootstrap Studio Owner in Kubernetes

```bash
kubectl exec -n vyora-studio deploy/vyora-api -- env OWNER_EMAIL="owner@yourdomain.com" node apps/api/dist/scripts/bootstrap-owner.js
```

### Load Testing & HPA Note

Run the bundled concurrent load tester against the running endpoint:

```bash
node scripts/load-test.mjs http://localhost:8088 50 500
```

> **Note:** Kubernetes `HorizontalPodAutoscaler` requires `metrics-server` in the cluster (`kube-system`) to read CPU/memory utilization metrics. Managed clusters (GKE/EKS/AKS) include it by default; on a fresh Docker Desktop cluster, install `metrics-server` if you want HPA to autoscale automatically based on live pod metrics.

## 5. Backups & Retention
- Schedule daily `pg_dump` snapshots of PostgreSQL (`vyora_studio`) with encrypted off-site retention.
- Enable versioning and lifecycle rules on your S3 bucket for uploaded media and private applicant resumes.
- Review `AuditLog` entries periodically; ordinary admins have no API to alter or delete audit logs.
