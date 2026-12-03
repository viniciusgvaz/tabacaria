
import mariadb from "mariadb";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";

config({ path: ".env.local" });

const __dirname = path.dirname(
  fileURLToPath(import.meta.url)
);

async function testConnection() {
  let connection;

  try {
    const url = new URL(process.env.DATABASE_URL);

    connection = await mariadb.createConnection({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.slice(1)),
      ssl: {
  ca: fs.readFileSync(
    path.join(__dirname, "certs", "mysql-ca.pem"),
    "utf8"
  ),
  rejectUnauthorized: true,
},
      connectTimeout: 10000,
    });

    console.log("Conexao estabelecida com sucesso!");

    const cipher = await connection.query(
      "SHOW SESSION STATUS LIKE 'Ssl_cipher'"
    );

    const version = await connection.query(
      "SHOW SESSION STATUS LIKE 'Ssl_version'"
    );

    const tables = await connection.query(
      "SHOW TABLES"
    );

    console.log("Criptografia:", cipher[0].Value);
    console.log("Versao TLS:", version[0].Value);
    console.log("Quantidade de tabelas:", tables.length);

const constraints = await connection.query(`
  SELECT
    CONSTRAINT_TYPE AS type,
    COUNT(*) AS total
  FROM information_schema.TABLE_CONSTRAINTS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME <> '_prisma_migrations'
  GROUP BY CONSTRAINT_TYPE
`);

console.log("\n=== RESTRICOES DO BANCO ===");

for (const item of constraints) {
  console.log(item.type + ":", Number(item.total));
}

console.log("\n=== TABELAS CRIADAS ===");

for (const table of tables) {
  console.log(Object.values(table)[0]);
}


  } catch (error) {
    console.error("Falha na conexao:", error.code);
    console.error("Mensagem:", error.message);
    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testConnection();
