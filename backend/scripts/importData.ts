import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import { pool } from "../src/config/database.js";

dotenv.config();

interface StockRow {
    date: string;
    symbol: string;
    name: string;
    sector: string;
    open: string;
    high: string;
    low: string;
    close: string;
    volume: string;
}

const csvPath = path.resolve("data/stocks.csv");
const logPath = path.resolve("data/import-errors.log");

const requiredColumns = [
    "date", "symbol", "name", "sector",
    "open", "high", "low", "close", "volume"
];

const isValidDate = (value: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T00:00:00Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
};

const validateRow = (row: StockRow): string | null => {
    if (!row.date || !isValidDate(row.date)) {
        return "Invalid date";
    }

    if (!row.symbol || !row.name || !row.sector) {
        return "Missing stock information";
    }

    const prices = [
        row.open, row.high, row.low, row.close
    ].map(Number);

    if (prices.some(price =>
        !Number.isFinite(price) || price <= 0
    )) {
        return "Invalid price values";
    }

    const [open, high, low, close] = prices;

    if (
        high < low ||
        high < open ||
        high < close ||
        low > open ||
        low > close
    ) {
        return "Invalid OHLC relationship";
    }

    if (!/^\d+$/.test(row.volume)) {
        return "Invalid volume";
    }

    const volume = Number(row.volume);

    if (!Number.isSafeInteger(volume)) {
        return "Volume exceeds safe integer range";
    }

    return null;
};

const importData = async () => {
    const skippedRows: string[] = [];
    const seenRows = new Set<string>();

    let imported = 0;
    let skipped = 0;

    const client = await pool.connect();

    try {
        if (!fs.existsSync(csvPath)) {
            throw new Error(`CSV file not found: ${csvPath}`);
        }

        const csvContent = fs.readFileSync(csvPath, "utf-8");

        const records: StockRow[] = parse(csvContent, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
            bom: true
        });

        if (
            records.length === 0 ||
            requiredColumns.some(column =>
                !Object.keys(records[0]).includes(column)
            )
        ) {
            throw new Error("CSV headers are missing or invalid");
        }

        console.log(`Total CSV rows: ${records.length}`);

        await client.query("BEGIN");

        for (let index = 0; index < records.length; index++) {
            const row = records[index];
            const lineNumber = index + 2;

            const error = validateRow(row);

            if (error) {
                skipped++;
                skippedRows.push(`Row ${lineNumber}: ${error}`);
                continue;
            }

            const key = `${row.symbol}:${row.date}`;

            if (seenRows.has(key)) {
                skipped++;
                skippedRows.push(
                    `Row ${lineNumber}: Duplicate stock/date in CSV`
                );
                continue;
            }

            seenRows.add(key);

            await client.query(
                `INSERT INTO instruments (symbol, name, sector)
                 VALUES ($1, $2, $3)
                 ON CONFLICT (symbol) DO NOTHING`,
                [row.symbol, row.name, row.sector]
            );

            const result = await client.query(
                `INSERT INTO daily_prices
                (symbol, trade_date, open, high, low, close, volume)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                ON CONFLICT (symbol, trade_date) DO NOTHING
                RETURNING id`,
                [
                    row.symbol,
                    row.date,
                    row.open,
                    row.high,
                    row.low,
                    row.close,
                    row.volume
                ]
            );

            if (result.rowCount === 0) {
                skipped++;
                skippedRows.push(
                    `Row ${lineNumber}: Already exists in database`
                );
                continue;
            }

            imported++;
        }

        await client.query("COMMIT");

        fs.writeFileSync(
            logPath,
            skippedRows.length
                ? skippedRows.join("\n")
                : "No rows skipped."
        );

        console.log("\nImport completed!");
        console.log(`Imported rows: ${imported}`);
        console.log(`Skipped rows: ${skipped}`);
        console.log(`Total rows: ${records.length}`);
        console.log(`Log file: ${logPath}`);

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Import failed:", error);

    } finally {
        client.release();
        await pool.end();
    }
};

importData();