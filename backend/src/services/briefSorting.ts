import { StockBrief } from "./briefTypes.js";

const severityPriority = {
  Critical: 3,
  Caution: 2,
  Info: 1,
};

export const sortBriefsByPriority = (briefs: StockBrief[]) => {
  return [...briefs].sort((a, b) => {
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
};