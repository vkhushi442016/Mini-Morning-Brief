
import { Request, Response } from "express";
import { getDailyBrief } from "../services/briefService.js";

export const getBrief = async (req: Request, res: Response) => {
  try {
    const date = req.query.date as string;

    // Validate date parameter
    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Date query parameter is required. Use YYYY-MM-DD.",
      });
    }

    // Validate date format and actual calendar date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format. Use YYYY-MM-DD.",
      });
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid calendar date.",
      });
    }

    const briefs = await getDailyBrief(date);

    return res.status(200).json({
      success: true,
      date,
      count: briefs.length,
      data: briefs,
    });
  } catch (error) {
    console.error("Get brief error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate daily brief.",
    });
  }
};
