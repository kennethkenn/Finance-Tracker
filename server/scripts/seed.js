import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const schemaPath = path.join(rootDir, "src", "db", "schema.sql");
const seedPath = path.join(rootDir, "src", "db", "seed.sql");

const runSqlFile = async (pool, filePath) => {
  const sql = await fs.readFile(filePath, "utf8");
  if (!sql.trim()) {
    return;
  }
  await pool.query(sql);
};

const run = async ({ seed }) => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL is not set. Create server/.env based on .env.example.");
    process.exit(1);
  }

  const pool = new Pool({ connectionString });

  try {
    await runSqlFile(pool, schemaPath);
    if (seed) {
      await runSqlFile(pool, seedPath);
    }
    console.log(seed ? "Database schema and seed data applied." : "Database schema applied.");
  } catch (error) {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

const shouldSeed = process.argv.includes("--seed");
run({ seed: shouldSeed });
