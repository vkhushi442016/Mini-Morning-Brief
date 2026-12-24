
import { StockPrice, StockBrief, BriefFlag } from "./briefTypes.js";

const getDayChangePercent = (
  currentClose: number,
  previousClose: number
): number => {
  return ((currentClose - previousClose) / previousClose) * 100;
};

const getVolumeRatio = (
  currentVolume: number,
  previousVolumes: number[]
): number => {
  const averageVolume =
    previousVolumes.reduce((sum, volume) => sum + volume, 0) /
    previousVolumes.length;

  return averageVolume === 0 ? 0 : currentVolume / averageVolume;
};

const getFlags = (
  dayChangePercent: number,
  volumeRatio: number,
  close: number,
  twentyDayHigh: number,
  twentyDayLow: number
): BriefFlag[] => {
  const flags: BriefFlag[] = [];

  if (Math.abs(dayChangePercent) >= 5) {
    flags.push({ name: "Large move", level: "Critical" });
  } else if (Math.abs(dayChangePercent) >= 2) {
    flags.push({ name: "Notable move", level: "Caution" });
  }

  if (volumeRatio >= 2) {
    flags.push({ name: "Volume spike", level: "Caution" });
  }

  if (close > twentyDayHigh) {
    flags.push({ name: "New 20-day high", level: "Info" });
  }

  if (close < twentyDayLow) {
    flags.push({ name: "New 20-day low", level: "Info" });
  }

  return flags;
};

const buildSentence = (
  symbol: string,
  close: number,
  dayChangePercent: number,
  volumeRatio: number
): string => {
  const direction = dayChangePercent >= 0 ? "up" : "down";

  return `${symbol} closed at ₹${close.toFixed(2)}, ${direction} ${Math.abs(
    dayChangePercent
  ).toFixed(2)}%, on ${volumeRatio.toFixed(
    1
  )} times its 20-day average volume.`;
};

export const calculateStockBrief = (
  stockPrices: StockPrice[],
  requestedDate?: string
): StockBrief => {
  const eligiblePrices = stockPrices
    .filter((price) => !requestedDate || price.trade_date <= requestedDate)
    .sort((a, b) => a.trade_date.localeCompare(b.trade_date));

  const current = eligiblePrices[eligiblePrices.length - 1];

  if (!current) {
    throw new Error("No stock price data available for the requested date");
  }

  const previous20Days = eligiblePrices.slice(-21, -1);

  if (previous20Days.length < 20) {
    return {
      symbol: current.symbol,
      name: current.name,
      sector: current.sector,
      close: current.close,
      dayChangePercent: 0,
      volumeRatio: 0,
      twentyDayHigh: 0,
      twentyDayLow: 0,
      flags: [],
      sentence: `${current.symbol}: Not enough history.`,
      notEnoughHistory: true,
    };
  }

  const previousTradingDay = previous20Days[previous20Days.length - 1];

  const dayChangePercent = getDayChangePercent(
    current.close,
    previousTradingDay.close
  );

  const volumeRatio = getVolumeRatio(
    current.volume,
    previous20Days.map((day) => day.volume)
  );

  const twentyDayHigh = Math.max(
    ...previous20Days.map((day) => day.close)
  );

  const twentyDayLow = Math.min(
    ...previous20Days.map((day) => day.close)
  );

  const flags = getFlags(
    dayChangePercent,
    volumeRatio,
    current.close,
    twentyDayHigh,
    twentyDayLow
  );

  const sentence = buildSentence(
    current.symbol,
    current.close,
    dayChangePercent,
    volumeRatio
  );

  return {
    symbol: current.symbol,
    name: current.name,
    sector: current.sector,
    close: current.close,
    dayChangePercent,
    volumeRatio,
    twentyDayHigh,
    twentyDayLow,
    flags,
    sentence,
    notEnoughHistory: false,
  };
};
