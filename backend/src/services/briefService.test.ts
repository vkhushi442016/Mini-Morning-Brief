import { describe, it, expect, vi, beforeEach } from "vitest";
import { pool } from "../config/database.js";
import { getDailyBrief } from "./briefService.js";

vi.mock("../config/database.js", () => ({
  pool: {
    query: vi.fn(),
  },
}));

describe("getDailyBrief", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return an empty array when selected date has no data", async () => {
    vi.mocked(pool.query).mockResolvedValueOnce({
      rows: [{ has_data: false }],
    } as any);

    const result = await getDailyBrief("2026-12-18");

    expect(result).toEqual([]);
    expect(pool.query).toHaveBeenCalledTimes(1);
  });
});