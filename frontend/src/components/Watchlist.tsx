
import type { Instrument, WatchlistItem } from "../types";

interface WatchlistProps {
  instruments: Instrument[];
  watchlist: WatchlistItem[];
  onAdd: (symbol: string) => void;
  onRemove: (symbol: string) => void;
}

const Watchlist = ({
  instruments,
  watchlist,
  onAdd,
  onRemove,
}: WatchlistProps) => {
  const availableInstruments = instruments.filter(
    (instrument) =>
      !watchlist.some((item) => item.symbol === instrument.symbol)
  );

  return (
    <aside className="watchlist-panel">
      <div className="watchlist-title">
        <h2>My watchlist</h2>
        <span className="watchlist-total">{watchlist.length} tracked</span>
      </div>

      <div className="add-stock">
        <select
          id="add-stock"
          defaultValue=""
          onChange={(event) => {
            if (event.target.value) {
              onAdd(event.target.value);
              event.target.value = "";
            }
          }}
        >
          <option value="" disabled>
            Add a stock
          </option>

          {availableInstruments.map((instrument) => (
            <option key={instrument.symbol} value={instrument.symbol}>
              {instrument.symbol} - {instrument.name}
            </option>
          ))}
        </select>
      </div>

      {watchlist.length === 0 ? (
        <p className="watchlist-empty">Your watchlist is empty. Add a stock above to get started.</p>
      ) : (
        <ul className="watchlist-items">
          {watchlist.map((item) => (
            <li key={item.symbol}>
              <div>
                <strong>{item.symbol}</strong>
                <span>{item.name}</span>
              </div>

              <button
                type="button"
                onClick={() => onRemove(item.symbol)}
                aria-label={`Remove ${item.symbol}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
};

export default Watchlist;
