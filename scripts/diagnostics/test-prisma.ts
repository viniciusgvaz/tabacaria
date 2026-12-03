
import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  const { prisma } = await import("../../src/lib/prisma");

  try {
    await prisma.$connect();

    console.log("Prisma Client conectado com sucesso!");

    const tls = await prisma.$queryRaw`
      SHOW SESSION STATUS LIKE 'Ssl_cipher'
    `;

    const users = await prisma.user.count();
    const products = await prisma.product.count();
    const orders = await prisma.order.count();

    console.log("TLS:", tls);
    console.log("Usuarios:", users);
    console.log("Produtos:", products);
    console.log("Pedidos:", orders);

    console.log("Teste concluido com sucesso!");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Falha no teste:", error.code ?? error.name);
  process.exitCode = 1;
});
