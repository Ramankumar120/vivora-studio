import { runSeed } from '../src/scripts/seed';

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
