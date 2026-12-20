#!/bin/sh
set -e
./node_modules/.bin/prisma migrate deploy --schema=apps/api/prisma/schema.prisma
node apps/api/dist/scripts/seed.js
exec node apps/api/dist/main.js
