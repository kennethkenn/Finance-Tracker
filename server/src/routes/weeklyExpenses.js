import { Router } from "express";
import pool from "../db/pool.js";

const router = Router();

const parseMonth = (value) => {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) {
    return null;
  }
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) {
    return null;
  }
  return { year, month };
};

const getWeeksInMonth = (year, month) => {
  const days = new Date(year, month, 0).getDate();
  return Math.ceil(days / 7);
};

router.get("/", async (req, res) => {
  const fallback = parseMonth(req.query.month);
  const now = new Date();
  const target = fallback ?? { year: now.getFullYear(), month: now.getMonth() + 1 };
  const monthValue = `${target.year}-${String(target.month).padStart(2, "0")}`;

  try {
    const result = await pool.query(
      `SELECT
        FLOOR((EXTRACT(DAY FROM occurred_on) - 1) / 7) + 1 AS week,
        SUM(ABS(amount)) AS total
       FROM transactions
       WHERE type = 'expense'
         AND TO_CHAR(occurred_on, 'YYYY-MM') = $1
       GROUP BY week
       ORDER BY week`,
      [monthValue]
    );

    const weekCount = getWeeksInMonth(target.year, target.month);
    const weeks = Array.from({ length: weekCount }, (_, index) => ({
      week: `Week ${index + 1}`,
      amount: 0
    }));

    result.rows.forEach((row) => {
      const weekIndex = Number(row.week) - 1;
      if (weeks[weekIndex]) {
        weeks[weekIndex].amount = Number(row.total) || 0;
      }
    });

    res.json({ month: monthValue, weeks });
  } catch (error) {
    console.error("Failed to load weekly expenses", error);
    res.status(500).json({ error: "Failed to load weekly expenses" });
  }
});

export default router;
