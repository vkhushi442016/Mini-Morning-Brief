
import { useCallback, useEffect, useState } from "react";
import Header from "../components/Header";
import StockCard from "../components/StockCard";
import Watchlist from "../components/Watchlist";
import { AlertTriangle, Eye, ShieldAlert } from "lucide-react";
import api from "../services/api";
import type {
    Instrument,
    StockBrief,
    WatchlistItem,
} from "../types";

const Dashboard = () => {
    const [selectedDate, setSelectedDate] = useState("2026-12-17");
    const [instruments, setInstruments] = useState<Instrument[]>([]);
    const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
    const [briefs, setBriefs] = useState<StockBrief[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchInstruments = async () => {
        try {
            const response = await api.get("/instruments");
            setInstruments(response.data.data);
        } catch (error) {
            console.error("Failed to fetch instruments:", error);
            setError("Unable to load instruments.");
        }
    };

    const fetchWatchlist = async () => {
        try {
            const response = await api.get("/watchlist");
            setWatchlist(response.data.data);
        } catch (error) {
            console.error("Failed to fetch watchlist:", error);
            setError("Unable to load watchlist.");
        }
    };

    const fetchBrief = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/brief", {
                params: { date: selectedDate },
            });

            setBriefs(response.data.data);
        } catch (error) {
            console.error("Failed to fetch brief:", error);
            setError("Unable to load daily brief.");
        } finally {
            setLoading(false);
        }
    }, [selectedDate]);

    useEffect(() => {
        fetchInstruments();
        fetchWatchlist();
    }, []);

    useEffect(() => {
        fetchBrief();
    }, [fetchBrief, watchlist]);

    const handleAddStock = async (symbol: string) => {
        try {
            setError("");

            await api.post("/watchlist", { symbol });

            await fetchWatchlist();
            await fetchBrief();

        } catch (error: any) {
            const message =
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Unable to add stock. Please try again.";

            setError(message);
        }
    };

    const handleRemoveStock = async (symbol: string) => {
        try {
            setError("");

            await api.delete(`/watchlist/${symbol}`);

            await fetchWatchlist();
            await fetchBrief();

        } catch (error: any) {
            const message =
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Unable to remove stock. Please try again.";

            setError(message);
        }
    };

    const criticalCount = briefs.reduce(
        (count, stock) =>
            count + stock.flags.filter((flag) => flag.level === "Critical").length,
        0
    );

    const cautionCount = briefs.reduce(
        (count, stock) =>
            count + stock.flags.filter((flag) => flag.level === "Caution").length,
        0
    );

    return (
        <main className="dashboard">
            <Header
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
            />

            {error && <p className="error-message">{error}</p>}

            <div className="welcome-row">
                <div>
                    <p className="eyebrow">Your morning market snapshot</p>
                    <h2>Good morning. Here’s the brief.</h2>
                </div>
                <span className="market-pill">Market overview</span>
            </div>

            <section className="summary-section">
                <div className="summary-card">
                    <span className="summary-icon green"><Eye size={19} /></span>
                    <div className="summary-copy"><span>Watchlist stocks</span><strong>{watchlist.length}</strong></div>
                </div>

                <div className="summary-card">
                    <span className="summary-icon red"><ShieldAlert size={19} /></span>
                    <div className="summary-copy"><span>Critical flags</span><strong>{criticalCount}</strong></div>
                </div>

                <div className="summary-card">
                    <span className="summary-icon amber"><AlertTriangle size={19} /></span>
                    <div className="summary-copy"><span>Caution flags</span><strong>{cautionCount}</strong></div>
                </div>
            </section>

            <div className="dashboard-content">
                <section className="brief-section">
                    <div className="section-heading">
                        <div><h2>Daily stock brief</h2><p>Signals and activity across your watchlist</p></div>
                        {briefs.length > 0 && <span className="brief-count">{briefs.length} {briefs.length === 1 ? "stock" : "stocks"}</span>}
                    </div>

                    {loading ? (
                        <div className="loading-state">Loading your daily brief…</div>
                    ) : error ? (
                        <div className="empty-state"><h3>Brief unavailable</h3><p>{error}</p></div>
                    ) : briefs.length === 0 ? (
                        <div className="empty-state"><h3>No trading data available</h3>
                            <p>
                                There is no historical trading data for the selected date.
                                Please select a date within the available dataset.
                            </p>
                        </div>
                    ) : (
                        <div className="stock-grid">
                            {briefs.map((stock) => (
                                <StockCard key={stock.symbol} stock={stock} />
                            ))}
                        </div>
                    )}
                </section>

                <Watchlist
                    instruments={instruments}
                    watchlist={watchlist}
                    onAdd={handleAddStock}
                    onRemove={handleRemoveStock}
                />
            </div>
        </main>
    );
};

export default Dashboard;
