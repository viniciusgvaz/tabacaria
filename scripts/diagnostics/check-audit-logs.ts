
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function main() {
  const { prisma } = await import(
    "../../src/lib/prisma"
  );

  try {
    const logs = await prisma.auditLog.findMany({
      take: 20,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        actorId: true,
        action: true,
        entityType: true,
        entityId: true,
        redactedChanges: true,
        createdAt: true,
      },
    });

    const total = await prisma.auditLog.count();

    const grouped = await prisma.auditLog.groupBy({
      by: ["action"],
      _count: {
        _all: true,
      },
    });

    console.log("\n=== AUDIT LOGS ===\n");

    console.log(
      "Total de registros:",
      total
    );

    console.log("\n=== EVENTOS POR TIPO ===\n");

    console.table(
      grouped.map((item) => ({
        action: item.action,
        total: item._count._all,
      }))
    );

    console.log("\n=== ULTIMOS REGISTROS ===\n");

    console.table(
      logs.map((log) => ({
        action: log.action,
        entityType: log.entityType,
        actorId: log.actorId,
        createdAt: log.createdAt.toISOString(),
      }))
    );

    console.log("\n=== METADADOS ===\n");

    console.dir(
      logs.map((log) => ({
        action: log.action,
        changes: log.redactedChanges,
      })),
      { depth: null }
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(() => {
  console.error(
    "Falha ao consultar registros de auditoria."
  );

  process.exitCode = 1;
});
