import { Router } from "express";
import pool from "../db/pool.js";

const router = Router();

router.get("/", async (req, res) => {
  const month = req.query.month;

  try {
    const result = await pool.query(
      `SELECT
        b.id,
        b.category_id,
        c.name AS category,
        b.monthly_limit AS limit,
        b.month,
        COALESCE(SUM(CASE WHEN t.type = 'expense' THEN ABS(t.amount) ELSE 0 END), 0) AS spent
      FROM budgets b
      LEFT JOIN categories c ON c.id = b.category_id
      LEFT JOIN transactions t
        ON t.category_id = b.category_id
        AND TO_CHAR(t.occurred_on, 'YYYY-MM') = b.month
      WHERE b.month = $1
      GROUP BY b.id, c.name, b.monthly_limit
      ORDER BY b.id`,
      [month]
    );

    res.json({ month, budgets: result.rows });
  } catch (error) {
    console.error("Failed to load budgets", error);
    res.status(500).json({ error: "Failed to load budgets" });
  }
});

router.post("/", async (req, res) => {
  const { categoryId, limit, month } = req.body;

  if (!categoryId || !limit || !month) {
    return res.status(400).json({ error: "categoryId, limit, and month are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO budgets (category_id, monthly_limit, month)
       VALUES ($1, $2, $3)
       RETURNING id, category_id, monthly_limit, month`,
      [categoryId, limit, month]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to create budget", error);
    res.status(500).json({ error: "Failed to create budget" });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { categoryId, limit, month } = req.body;

  if (!categoryId || !limit || !month) {
    return res.status(400).json({ error: "categoryId, limit, and month are required" });
  }

  try {
    const result = await pool.query(
      `UPDATE budgets
       SET category_id = $1, monthly_limit = $2, month = $3
       WHERE id = $4
       RETURNING id, category_id, monthly_limit, month`,
      [categoryId, limit, month, id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Budget not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to update budget", error);
    res.status(500).json({ error: "Failed to update budget" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(`DELETE FROM budgets WHERE id = $1 RETURNING id`, [
      id
    ]);

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Budget not found" });
    }

    res.json({ id: result.rows[0].id });
  } catch (error) {
    console.error("Failed to delete budget", error);
    res.status(500).json({ error: "Failed to delete budget" });
  }
});

export default router;
