
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function createPrismaClient() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL nao configurada.");
  }

  const url = new URL(databaseUrl);

  if (url.protocol !== "mysql:") {
    throw new Error("Protocolo de banco de dados invalido.");
  }

  const certificatePath = resolve(
    process.cwd(),
    "certs",
    "mysql-ca.pem"
  );

  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),

    connectionLimit: 5,
    connectTimeout: 15000,
    acquireTimeout: 20000,
    idleTimeout: 300,
    timezone: "+00:00",

    ssl: {
      ca: readFileSync(certificatePath, "utf8"),
      rejectUnauthorized: true,
      minVersion: "TLSv1.2",
    },
  });

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
