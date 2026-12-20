#!/usr/bin/env node
/**
 * Lightweight concurrent HTTP load tester for VYORA Studio.
 * Usage: node scripts/load-test.mjs [baseUrl] [concurrency] [totalRequests]
 */
const baseUrl = process.argv[2] || 'http://localhost:8088';
const concurrency = Number(process.argv[3] || 30);
const totalRequests = Number(process.argv[4] || 300);

const targets = [
  '/',
  '/api/v1/public/settings',
  '/api/v1/public/pages/home',
  '/api/v1/public/services',
  '/api/v1/public/projects',
];

async function run() {
  let completed = 0;
  let ok = 0;
  let failed = 0;
  const statusCounts = {};
  const latencies = [];
  const startAll = performance.now();

  async function worker() {
    while (true) {
      const idx = completed++;
      if (idx >= totalRequests) break;
      const path = targets[idx % targets.length];
      const t0 = performance.now();
      try {
        const res = await fetch(`${baseUrl}${path}`);
        await res.arrayBuffer();
        const dt = performance.now() - t0;
        latencies.push(dt);
        statusCounts[res.status] = (statusCounts[res.status] || 0) + 1;
        if (res.ok) ok++;
        else failed++;
      } catch {
        failed++;
        statusCounts['ERR'] = (statusCounts['ERR'] || 0) + 1;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const totalSec = (performance.now() - startAll) / 1000;
  latencies.sort((a, b) => a - b);
  const pct = (p) => latencies[Math.min(latencies.length - 1, Math.floor((p / 100) * latencies.length))] || 0;

  console.log(JSON.stringify({
    baseUrl,
    concurrency,
    totalRequests,
    durationSeconds: Number(totalSec.toFixed(2)),
    rps: Number((totalRequests / totalSec).toFixed(1)),
    ok,
    failed,
    statusCounts,
    latencyMs: {
      p50: Number(pct(50).toFixed(1)),
      p95: Number(pct(95).toFixed(1)),
      p99: Number(pct(99).toFixed(1)),
      max: Number((latencies[latencies.length - 1] || 0).toFixed(1)),
    },
  }, null, 2));

  if (failed > 0) process.exit(1);
}

run();
