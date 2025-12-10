import { Router } from "express";
import pool from "../db/pool.js";

const router = Router();

router.get("/", async (req, res) => {
  const month = req.query.month;

  try {
    const topCategoryResult = await pool.query(
      `SELECT c.name, SUM(ABS(t.amount)) AS total
       FROM transactions t
       LEFT JOIN categories c ON c.id = t.category_id
       WHERE t.type = 'expense'
         AND TO_CHAR(t.occurred_on, 'YYYY-MM') = $1
       GROUP BY c.name
       ORDER BY total DESC
       LIMIT 1`,
      [month]
    );

    const budgetAlertResult = await pool.query(
      `SELECT c.name, b.monthly_limit AS limit,
              COALESCE(SUM(ABS(t.amount)), 0) AS spent
       FROM budgets b
       LEFT JOIN categories c ON c.id = b.category_id
       LEFT JOIN transactions t
         ON t.category_id = b.category_id
         AND t.type = 'expense'
         AND TO_CHAR(t.occurred_on, 'YYYY-MM') = b.month
       WHERE b.month = $1
       GROUP BY c.name, b.monthly_limit
       ORDER BY (COALESCE(SUM(ABS(t.amount)), 0) / NULLIF(b.monthly_limit, 0)) DESC
       LIMIT 1`,
      [month]
    );

    const recurringResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) AS recurring
       FROM recurring_transactions
       WHERE active = true`
    );

    const incomeResult = await pool.query(
      `SELECT COALESCE(SUM(expected_amount), 0) AS income
       FROM income_streams`
    );

    const topCategory = topCategoryResult.rows[0];
    const budgetAlert = budgetAlertResult.rows[0];
    const recurring = Number(recurringResult.rows[0]?.recurring || 0);
    const income = Number(incomeResult.rows[0]?.income || 0);
    const cashBufferMonths =
      recurring > 0 ? Math.round((income / recurring) * 10) / 10 : 0;

    res.json({
      month,
      topCategory,
      budgetAlert,
      cashBufferMonths
    });
  } catch (error) {
    console.error("Failed to load insights", error);
    res.status(500).json({ error: "Failed to load insights" });
  }
});

export default router;
