
export interface Instrument {
  symbol: string;
  name: string;
  sector: string;
}

export interface WatchlistItem extends Instrument {
  created_at?: string;
}

export interface BriefFlag {
  name: string;
  level: "Critical" | "Caution" | "Info";
}

export interface StockBrief {
  symbol: string;
  name: string;
  sector: string;
  close: number;
  dayChangePercent: number;
  volumeRatio: number;
  twentyDayHigh: number;
  twentyDayLow: number;
  flags: BriefFlag[];
  sentence: string;
  notEnoughHistory?: boolean;
}
