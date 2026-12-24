export type FlagLevel = "Critical" | "Caution" | "Info";

export interface StockPrice {
    symbol: string;
    name: string;
    sector: string;
    trade_date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export interface BriefFlag {
    name: string;
    level: FlagLevel;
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