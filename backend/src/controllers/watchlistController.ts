
import { Request, Response } from "express";
import { pool } from "../config/database.js";

export const getWatchlist = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT i.symbol, i.name, i.sector, w.created_at
      FROM watchlist w
      INNER JOIN instruments i ON i.symbol = w.symbol
      ORDER BY w.created_at DESC
    `);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get watchlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch watchlist",
    });
  }
};

export const addToWatchlist = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.body;

    if (!symbol || typeof symbol !== "string") {
      return res.status(400).json({
        success: false,
        message: "A valid stock symbol is required",
      });
    }

    const normalizedSymbol = symbol.trim().toUpperCase();

    const instrument = await pool.query(
      "SELECT symbol FROM instruments WHERE symbol = $1",
      [normalizedSymbol]
    );

    if (instrument.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Instrument not found",
      });
    }

    const result = await pool.query(
      `INSERT INTO watchlist (symbol)
       VALUES ($1)
       ON CONFLICT (symbol) DO NOTHING
       RETURNING symbol`,
      [normalizedSymbol]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: "Stock is already in your watchlist",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Stock added to watchlist",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Add watchlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add stock to watchlist",
    });
  }
};

export const removeFromWatchlist = async (req: Request, res: Response) => {
  try {
    const symbolParam = req.params.symbol;
    const symbol = (Array.isArray(symbolParam) ? symbolParam[0] : symbolParam)
      ?.trim()
      .toUpperCase();
      
    if (!symbol) {
      return res.status(400).json({
        success: false,
        message: "Stock symbol is required",
      });
    }

    const result = await pool.query(
      "DELETE FROM watchlist WHERE symbol = $1 RETURNING symbol",
      [symbol]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Stock not found in watchlist",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Stock removed from watchlist",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Remove watchlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove stock from watchlist",
    });
  }
};
