import { Router } from "express";
import pool from "../db/pool.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        t.id,
        t.label,
        t.amount,
        t.type,
        t.category_id,
        t.account_id,
        to_char(t.occurred_on, 'YYYY-MM-DD') AS date
      FROM transactions t
      ORDER BY t.occurred_on DESC
      LIMIT 25`
    );

    res.json({ transactions: result.rows });
  } catch (error) {
    console.error("Failed to load transactions", error);
    res.status(500).json({ error: "Failed to load transactions" });
  }
});

router.post("/", async (req, res) => {
  const { label, amount, type, date, categoryId, accountId } = req.body;

  if (!label || !amount || !type || !date) {
    return res.status(400).json({ error: "label, amount, type, and date are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO transactions (label, amount, type, category_id, account_id, occurred_on)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, label, amount, type, to_char(occurred_on, 'YYYY-MM-DD') AS date`,
      [label, amount, type, categoryId || null, accountId || null, date]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to create transaction", error);
    res.status(500).json({ error: "Failed to create transaction" });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { label, amount, type, date, categoryId, accountId } = req.body;

  if (!label || !amount || !type || !date) {
    return res.status(400).json({ error: "label, amount, type, and date are required" });
  }

  try {
    const result = await pool.query(
      `UPDATE transactions
       SET label = $1,
           amount = $2,
           type = $3,
           category_id = $4,
           account_id = $5,
           occurred_on = $6
       WHERE id = $7
       RETURNING id, label, amount, type, to_char(occurred_on, 'YYYY-MM-DD') AS date`,
      [label, amount, type, categoryId || null, accountId || null, date, id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to update transaction", error);
    res.status(500).json({ error: "Failed to update transaction" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM transactions WHERE id = $1 RETURNING id`,
      [id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json({ id: result.rows[0].id });
  } catch (error) {
    console.error("Failed to delete transaction", error);
    res.status(500).json({ error: "Failed to delete transaction" });
  }
});

export default router;
