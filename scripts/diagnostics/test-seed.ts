
import { config } from "dotenv";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

config({ path: ".env.local" });

async function main() {
  const { prisma } = await import("../../src/lib/prisma");

  async function snapshot() {
    return {
      settings: await prisma.storeSettings.findMany({
        orderBy: { id: "asc" },
      }),
      payments: await prisma.paymentMethod.findMany({
        orderBy: { code: "asc" },
      }),
    };
  }

  try {
    console.log("Iniciando teste de idempotencia...");

    const before = await snapshot();

    assert.equal(before.settings.length, 1);
    assert.equal(before.payments.length, 4);

    const result = spawnSync(
      "npx prisma db seed",
      {
        stdio: "inherit",
        shell: true,
      }
    );

    assert.equal(result.status, 0, "Falha na execucao do seed");

    const after = await snapshot();

    assert.deepEqual(after, before);

    console.log("\n=== RESULTADO DA VALIDACAO ===");
    console.log("Configuracoes:", after.settings.length);
    console.log("Formas de pagamento:", after.payments.length);
    console.log("Registros duplicados: nenhum");
    console.log("Dados anteriores: preservados");
    console.log("IDEMPOTENCIA: APROVADA");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Falha na validacao:", error.message);
  process.exitCode = 1;
});
