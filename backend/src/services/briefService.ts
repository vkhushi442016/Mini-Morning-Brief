
import { pool } from "../config/database.js";
import { calculateStockBrief } from "./briefEngine.js";
import { StockPrice, StockBrief } from "./briefTypes.js";
import { sortBriefsByPriority } from "./briefSorting.js";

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

const briefs = Object.values(groupedPrices).map(prices =>
  calculateStockBrief(prices, requestedDate)
);

const severityPriority = {
  Critical: 3,
  Caution: 2,
  Info: 1,
};

briefs.sort((a, b) => {
  const getHighestSeverity = (stock: StockBrief) => {
    if (stock.flags.length === 0) return 0;

    return Math.max(
      ...stock.flags.map(flag => severityPriority[flag.level])
    );
  };

  const severityDifference =
    getHighestSeverity(b) - getHighestSeverity(a);

  if (severityDifference !== 0) {
    return severityDifference;
  }

  return Math.abs(b.dayChangePercent) - Math.abs(a.dayChangePercent);
});

return briefs;
}