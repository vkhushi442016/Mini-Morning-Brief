-- 1. Instruments table
CREATE TABLE IF NOT EXISTS instruments (
    symbol VARCHAR(20) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    sector VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Daily stock prices
CREATE TABLE IF NOT EXISTS daily_prices (
    id BIGSERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL,
    trade_date DATE NOT NULL,

    open NUMERIC(12, 2) NOT NULL,
    high NUMERIC(12, 2) NOT NULL,
    low NUMERIC(12, 2) NOT NULL,
    close NUMERIC(12, 2) NOT NULL,

    volume BIGINT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_instrument
        FOREIGN KEY (symbol)
        REFERENCES instruments(symbol),

    CONSTRAINT unique_symbol_date
        UNIQUE (symbol, trade_date),

    CONSTRAINT valid_prices
        CHECK (
            open > 0 AND
            high > 0 AND
            low > 0 AND
            close > 0 AND
            high >= low AND
            high >= open AND
            high >= close AND
            low <= open AND
            low <= close
        ),

    CONSTRAINT valid_volume
        CHECK (volume >= 0)
);

-- 3. Watchlist table
CREATE TABLE IF NOT EXISTS watchlist (
    id BIGSERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL UNIQUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_watchlist_instrument
        FOREIGN KEY (symbol)
        REFERENCES instruments(symbol)
        ON DELETE CASCADE
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_daily_prices_symbol_date
ON daily_prices(symbol, trade_date DESC);

CREATE INDEX IF NOT EXISTS idx_daily_prices_date
ON daily_prices(trade_date);