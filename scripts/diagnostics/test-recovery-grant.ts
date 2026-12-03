
import { config } from "dotenv";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

config({ path: ".env.local" });

async function main() {
  const { prisma } = await import("../../src/lib/prisma");

  const sessionId = randomUUID();
  const supabaseId = randomUUID();

  try {
    await prisma.passwordRecoveryGrant.create({
      data: {
        sessionId,
        supabaseId,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    console.log("Autorizacao de teste criada.");
    console.log("Simulando 10 requisicoes simultaneas...");

    const results = await Promise.all(
      Array.from({ length: 10 }, async () => {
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
      })
    );

    const approved = results.filter(Boolean).length;
    const rejected = results.length - approved;

    console.log("\n=== RESULTADO ===");
    console.log("Requisicoes:", results.length);
    console.log("Aprovadas:", approved);
    console.log("Rejeitadas:", rejected);

    assert.equal(approved, 1);
    assert.equal(rejected, 9);

    console.log("\nTESTE DE CONCORRENCIA: APROVADO!");
  } finally {
    try {
      await prisma.passwordRecoveryGrant.deleteMany({
        where: { sessionId, supabaseId },
      });

      console.log("Dados temporarios removidos.");
    } finally {
      await prisma.$disconnect();
    }
  }
}

main().catch((error) => {
  console.error("Falha no teste:", error.message);
  process.exitCode = 1;
});
