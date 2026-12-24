import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./config/database.js";

import briefRoutes from "./routes/briefRoutes.js";
import instrumentRoutes from "./routes/instrumentRoutes.js";
import watchlistRoutes from "./routes/watchlistRoutes.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());


app.use("/api/brief", briefRoutes);

app.use("/api/instruments", instrumentRoutes);
app.use("/api/watchlist", watchlistRoutes);

// Health check API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Mini Morning Brief API is running"
    });
});

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();