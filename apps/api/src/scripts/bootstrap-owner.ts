import 'dotenv/config';
import { PrismaClient, AdminMembershipStatus } from '@prisma/client';
import { PERMISSIONS } from '@vyora/shared-types';

async function bootstrapOwner() {
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();

  if (!ownerEmail || !ownerEmail.includes('@')) {
    console.error(
      'ERROR: OWNER_EMAIL environment variable is missing or invalid.\n' +
        'Set OWNER_EMAIL="you@yourdomain.com" before running owner bootstrap.',
    );
    process.exit(1);
  }

  const prisma = new PrismaClient();

  try {
    const existing = await prisma.user.findUnique({
      where: { email: ownerEmail },
      include: { membership: { include: { role: true } } },
    });
    if (
      existing?.membership?.status === AdminMembershipStatus.ACTIVE &&
      existing.membership.role.key === 'OWNER'
    ) {
      console.log(`Owner ${ownerEmail} is already active (membership ${existing.membership.id}).`);
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const ownerRole = await tx.role.upsert({
        where: { name: 'Studio Owner' },
        update: {
          key: 'OWNER',
          isSystem: true,
          isProtected: true,
          permissions: [...PERMISSIONS],
        },
        create: {
          key: 'OWNER',
          name: 'Studio Owner',
          description: 'Full unrestricted control over VYORA Studio.',
          isSystem: true,
          isProtected: true,
          permissions: [...PERMISSIONS],
        },
      });

      const user = await tx.user.upsert({
        where: { email: ownerEmail },
        update: { emailVerified: true },
        create: {
          email: ownerEmail,
          name: 'VYORA Studio Owner',
          emailVerified: true,
        },
      });

      const membership = await tx.adminMembership.upsert({
        where: { userId: user.id },
        update: {
          roleId: ownerRole.id,
          status: AdminMembershipStatus.ACTIVE,
          activatedAt: new Date(),
          suspendedAt: null,
          revokedAt: null,
        },
        create: {
          userId: user.id,
          roleId: ownerRole.id,
          status: AdminMembershipStatus.ACTIVE,
          activatedAt: new Date(),
          notes: 'Bootstrapped via trusted CLI OWNER_EMAIL process',
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          actorEmail: ownerEmail,
          action: 'OWNER_BOOTSTRAPPED',
          targetType: 'AdminMembership',
          targetId: membership.id,
          metadata: { roleKey: 'OWNER' },
        },
      });

      return { user, membership, ownerRole };
    });

    console.log(`Owner bootstrap succeeded for ${result.user.email} (membership ${result.membership.id}).`);
    console.log('The Owner can now authenticate with this Google account via the Admin Google OAuth flow.');
  } finally {
    await prisma.$disconnect();
  }
}

bootstrapOwner().catch((error) => {
  console.error('Owner bootstrap failed:', error);
  process.exit(1);
});
