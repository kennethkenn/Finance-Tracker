import { Router } from "express";
import pool from "../db/pool.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        r.id,
        r.name,
        r.amount,
        r.cadence,
        r.category_id,
        c.name AS category,
        r.active,
        r.start_date
      FROM recurring_transactions r
      LEFT JOIN categories c ON c.id = r.category_id
      WHERE r.active = true
      ORDER BY r.id`
    );

    res.json({ recurring: result.rows });
  } catch (error) {
    console.error("Failed to load recurring transactions", error);
    res.status(500).json({ error: "Failed to load recurring transactions" });
  }
});

router.post("/", async (req, res) => {
  const { name, amount, cadence, categoryId, startDate } = req.body;

  if (!name || !amount || !cadence || !startDate) {
    return res
      .status(400)
      .json({ error: "name, amount, cadence, and startDate are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO recurring_transactions (name, amount, cadence, category_id, start_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, amount, cadence, category_id, start_date, active`,
      [name, amount, cadence, categoryId || null, startDate]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to create recurring transaction", error);
    res.status(500).json({ error: "Failed to create recurring transaction" });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, amount, cadence, categoryId, startDate, active } = req.body;

  if (!name || !amount || !cadence || !startDate) {
    return res
      .status(400)
      .json({ error: "name, amount, cadence, and startDate are required" });
  }

  try {
    const result = await pool.query(
      `UPDATE recurring_transactions
       SET name = $1,
           amount = $2,
           cadence = $3,
           category_id = $4,
           start_date = $5,
           active = $6
       WHERE id = $7
       RETURNING id, name, amount, cadence, category_id, start_date, active`,
      [name, amount, cadence, categoryId || null, startDate, active ?? true, id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Recurring transaction not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to update recurring transaction", error);
    res.status(500).json({ error: "Failed to update recurring transaction" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM recurring_transactions WHERE id = $1 RETURNING id`,
      [id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Recurring transaction not found" });
    }

    res.json({ id: result.rows[0].id });
  } catch (error) {
    console.error("Failed to delete recurring transaction", error);
    res.status(500).json({ error: "Failed to delete recurring transaction" });
  }
});

export default router;
