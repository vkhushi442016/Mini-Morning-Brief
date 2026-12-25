import { describe, it, expect } from "vitest";
import { sortBriefsByPriority } from "./briefSorting.js";
import { StockBrief } from "./briefTypes.js";

const createBrief = (
  symbol: string,
  change: number,
  level?: "Critical" | "Caution" | "Info"
): StockBrief => ({
  symbol,
  name: symbol,
  sector: "Technology",
  close: 100,
  dayChangePercent: change,
  volumeRatio: 1,
  twentyDayHigh: 110,
  twentyDayLow: 90,
  flags: level ? [{ name: "Test flag", level }] : [],
  sentence: "Test sentence",
});

describe("sortBriefsByPriority", () => {
  it("sorts stocks by severity and then absolute daily change", () => {
    const briefs = [
      createBrief("AAA", 1, "Info"),
      createBrief("BBB", 3, "Critical"),
      createBrief("CCC", -6, "Critical"),
      createBrief("DDD", 4, "Caution"),
      createBrief("EEE", 8),
    ];

    const result = sortBriefsByPriority(briefs);

    expect(result.map(stock => stock.symbol)).toEqual([
      "CCC",
      "BBB",
      "DDD",
      "AAA",
      "EEE",
    ]);
  });
});