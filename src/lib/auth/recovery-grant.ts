
import "server-only";

import { prisma } from "@/lib/prisma";

const RECOVERY_DURATION_MS = 15 * 60 * 1000;

export async function registerRecoveryGrant(
  supabaseId: string,
  sessionId: string
) {
  return prisma.passwordRecoveryGrant.create({
    data: {
      sessionId,
      supabaseId,
      expiresAt: new Date(
        Date.now() + RECOVERY_DURATION_MS
      ),
    },
  });
}

export async function consumeRecoveryGrant(
  supabaseId: string,
  sessionId: string
): Promise<boolean> {
  const now = new Date();

  const result =
    await prisma.passwordRecoveryGrant.updateMany({
      where: {
        sessionId,
        supabaseId,
        consumedAt: null,
        expiresAt: {
          gt: now,
        },
      },
      data: {
        consumedAt: now,
      },
    });

  return result.count === 1;
}

export async function cleanupExpiredRecoveryGrants() {
  return prisma.passwordRecoveryGrant.deleteMany({
    where: {
      expiresAt: {
        lte: new Date(),
      },
    },
  });
}
