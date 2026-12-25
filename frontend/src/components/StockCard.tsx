import type { StockBrief } from "../types";

interface StockCardProps {
  stock: StockBrief;
}

const StockCard = ({ stock }: StockCardProps) => (
  <article className="stock-card">
    <div className="stock-card-header">
      <div>
        <h3>{stock.name}</h3>
        <span>{stock.symbol} · {stock.sector}</span>
      </div>
      <strong className={`change-badge ${stock.dayChangePercent >= 0 ? "positive" : "negative"}`}>
        {stock.notEnoughHistory
          ? "Not enough history"
          : `${stock.dayChangePercent >= 0 ? "+" : ""}${stock.dayChangePercent.toFixed(2)}%`}
      </strong>
    </div>

    <div className="stock-metrics">
      <div><span>Closing price</span><strong>₹{stock.close.toFixed(2)}</strong></div>
      <div><span>Volume ratio</span><strong>{stock.notEnoughHistory ? "—" : `${stock.volumeRatio.toFixed(2)}x`}</strong></div>
      <div><span>20-day high</span><strong>{stock.notEnoughHistory ? "—" : `₹${stock.twentyDayHigh.toFixed(2)}`}</strong></div>
      <div><span>20-day low</span><strong>{stock.notEnoughHistory ? "—" : `₹${stock.twentyDayLow.toFixed(2)}`}</strong></div>
    </div>

    <div className="stock-flags">
      {stock.flags.length === 0 ? <span className="no-flags">No significant flags</span> : stock.flags.map((flag) => (
        <span key={flag.name} className={`flag flag-${flag.level.toLowerCase()}`}>
          {flag.level}: {flag.name}
        </span>
      ))}
    </div>
    <p className="stock-sentence">{stock.sentence}</p>
  </article>
);

export default StockCard;
