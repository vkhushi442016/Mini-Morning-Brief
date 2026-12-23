import { pool } from "../src/config/database.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const migrationPath = path.join(__dirname, "../migrations");

const runMigrations = async () => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        await client.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                id SERIAL PRIMARY KEY,
                migration_name VARCHAR(255) UNIQUE NOT NULL,
                executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        const files = (await fs.readdir(migrationPath))
            .filter(file => file.endsWith(".sql"))
            .sort();

        for (const file of files) {
            const existing = await client.query(
                `SELECT id FROM schema_migrations
                 WHERE migration_name = $1`,
                [file]
            );

            if (existing.rows.length > 0) {
                console.log(`Already executed: ${file}`);
                continue;
            }

            const sql = await fs.readFile(
                path.join(migrationPath, file),
                "utf-8"
            );

            await client.query(sql);

            await client.query(
                `INSERT INTO schema_migrations (migration_name)
                 VALUES ($1)`,
                [file]
            );

            console.log(`Migration completed: ${file}`);
        }

        await client.query("COMMIT");

        console.log("All migrations completed successfully.");

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Migration failed:", error);
        process.exitCode = 1;

    } finally {
        client.release();
        await pool.end();
    }
};

runMigrations();