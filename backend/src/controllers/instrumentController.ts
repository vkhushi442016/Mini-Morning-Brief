
import { Request, Response } from "express";
import { pool } from "../config/database.js";

export const getInstruments = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT symbol, name, sector
      FROM instruments
      ORDER BY symbol ASC
    `);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get instruments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch instruments",
    });
  }
};
