#!/bin/sh
set -e
./node_modules/.bin/prisma migrate deploy --schema=apps/api/prisma/schema.prisma
node apps/api/dist/scripts/seed.js
if [ -n "$OWNER_EMAIL" ]; then
  node apps/api/dist/scripts/bootstrap-owner.js
fi
exec node apps/api/dist/main.js
