
import { useCallback, useEffect, useState } from "react";
import Header from "../components/Header";
import StockCard from "../components/StockCard";
import Watchlist from "../components/Watchlist";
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

            <section className="summary-section">
                <div className="summary-card">
                    <span>Watchlist Stocks</span>
                    <strong>{watchlist.length}</strong>
                </div>

                <div className="summary-card">
                    <span>Critical Flags</span>
                    <strong>{criticalCount}</strong>
                </div>

                <div className="summary-card">
                    <span>Caution Flags</span>
                    <strong>{cautionCount}</strong>
                </div>
            </section>

            <div className="dashboard-content">
                <section className="brief-section">
                    <h2>Daily Stock Brief</h2>

                    {loading ? (
                        <div className="flex justify-center items-center py-12">
                            <p className="text-gray-500 animate-pulse">
                                Loading daily brief...
                            </p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-600">
                            {error}
                        </div>
                    ) : briefs.length === 0 ? (
                        <div className="bg-white border border-dashed border-gray-300 rounded-xl p-10 text-center">
                            <h3 className="text-lg font-semibold text-gray-800">
                                No stocks in your watchlist
                            </h3>
                            <p className="text-gray-500 mt-2">
                                Add stocks to your watchlist to see their daily brief.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
