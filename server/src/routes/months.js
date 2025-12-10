import { Router } from "express";
import pool from "../db/pool.js";

const router = Router();

const formatMonthLabel = (value) => {
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) {
    return value;
  }
  const date = new Date(year, month - 1, 1);
  return date.toLocaleString("en-US", { month: "short", year: "numeric" });
};

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT month FROM (
         SELECT TO_CHAR(occurred_on, 'YYYY-MM') AS month FROM transactions
         UNION
         SELECT month FROM budgets
       ) months
       ORDER BY month DESC`
    );

    let months = result.rows.map((row) => ({
      value: row.month,
      label: formatMonthLabel(row.month)
    }));

    if (!months.length) {
      const now = new Date();
      const value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      months = [{ value, label: formatMonthLabel(value) }];
    }

    res.json({ months });
  } catch (error) {
    console.error("Failed to load months", error);
    res.status(500).json({ error: "Failed to load months" });
  }
});

export default router;
