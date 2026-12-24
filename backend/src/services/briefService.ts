
import { pool } from "../config/database.js";
import { calculateStockBrief } from "./briefEngine.js";
import { StockPrice, StockBrief } from "./briefTypes.js";

export const getDailyBrief = async (
  requestedDate: string
): Promise<StockBrief[]> => {
  const query = `
    SELECT
      i.symbol,
      i.name,
      i.sector,
      dp.trade_date,
      dp.open,
      dp.high,
      dp.low,
      dp.close,
      dp.volume
    FROM watchlist w
    INNER JOIN instruments i
      ON i.symbol = w.symbol
    INNER JOIN daily_prices dp
      ON dp.symbol = i.symbol
    WHERE dp.trade_date <= $1
    ORDER BY i.symbol ASC, dp.trade_date ASC
  `;

  const result = await pool.query(query, [requestedDate]);

  // PostgreSQL NUMERIC and BIGINT values may be returned as strings.
  const groupedPrices: Record<string, StockPrice[]> = {};

  for (const row of result.rows) {
    const price: StockPrice = {
      symbol: row.symbol,
      name: row.name,
      sector: row.sector,
      trade_date: row.trade_date instanceof Date
        ? row.trade_date.toISOString().slice(0, 10)
        : String(row.trade_date).slice(0, 10),
      open: Number(row.open),
      high: Number(row.high),
      low: Number(row.low),
      close: Number(row.close),
      volume: Number(row.volume),
    };

    if (!groupedPrices[price.symbol]) {
      groupedPrices[price.symbol] = [];
    }

    groupedPrices[price.symbol].push(price);
  }

  const briefs = Object.values(groupedPrices).map((prices) =>
    calculateStockBrief(prices, requestedDate)
  );

  return briefs;
};
