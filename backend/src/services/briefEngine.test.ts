
import { describe, it, expect } from "vitest";
import { calculateStockBrief } from "./briefEngine.js";
import { StockPrice } from "./briefTypes.js";

const createPrices = (): StockPrice[] => {
  const prices: StockPrice[] = [];

  // Create 21 trading days of sample data.
  for (let i = 1; i <= 21; i++) {
    prices.push({
      symbol: "TEST",
      name: "Test Company",
      sector: "Technology",
      trade_date: `2026-01-${String(i).padStart(2, "0")}`,
      open: 100,
      high: 110,
      low: 90,
      close: 100,
      volume: 1000,
    });
  }

  return prices;
};

describe("Brief Engine", () => {
  it("should calculate daily change correctly", () => {
    const prices = createPrices();

    prices[20].close = 105;

    const result = calculateStockBrief(prices);

    expect(result.dayChangePercent).toBe(5);
  });

  it("should generate Critical flag for a large move", () => {
    const prices = createPrices();

    prices[20].close = 106;

    const result = calculateStockBrief(prices);

    expect(result.flags).toContainEqual({
      name: "Large move",
      level: "Critical",
    });
  });

  it("should generate Caution flag for a notable move", () => {
    const prices = createPrices();

    prices[20].close = 103;

    const result = calculateStockBrief(prices);

    expect(result.flags).toContainEqual({
      name: "Notable move",
      level: "Caution",
    });
  });

  it("should generate Volume spike flag", () => {
    const prices = createPrices();

    prices[20].volume = 2500;

    const result = calculateStockBrief(prices);

    expect(result.flags).toContainEqual({
      name: "Volume spike",
      level: "Caution",
    });
  });

  it("should generate New 20-day high flag", () => {
    const prices = createPrices();

    prices[20].close = 120;

    const result = calculateStockBrief(prices);

    expect(result.flags).toContainEqual({
      name: "New 20-day high",
      level: "Info",
    });
  });

  it("should generate New 20-day low flag", () => {
    const prices = createPrices();

    prices[20].close = 80;

    const result = calculateStockBrief(prices);

    expect(result.flags).toContainEqual({
      name: "New 20-day low",
      level: "Info",
    });
  });

  it("should show Not enough history when fewer than 21 days exist", () => {
    const prices = createPrices().slice(0, 20);

    const result = calculateStockBrief(prices);

    expect(result.notEnoughHistory).toBe(true);
    expect(result.flags).toHaveLength(0);
    expect(result.sentence).toContain("Not enough history");
  });

  it("should calculate for the requested date, not a later date", () => {
    const prices = createPrices();

    prices[20].close = 150;

    const result = calculateStockBrief(prices, "2026-01-20");

    expect(result.close).toBe(100);
  });
});
