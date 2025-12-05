import { Router } from "express";
import pool from "../db/pool.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        id,
        name,
        expected_amount AS amount,
        cadence
      FROM income_streams
      ORDER BY id`
    );

    res.json({ incomeStreams: result.rows });
  } catch (error) {
    console.error("Failed to load income streams", error);
    res.status(500).json({ error: "Failed to load income streams" });
  }
});

router.post("/", async (req, res) => {
  const { name, amount, cadence } = req.body;

  if (!name || !amount || !cadence) {
    return res.status(400).json({ error: "name, amount, and cadence are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO income_streams (name, cadence, expected_amount)
       VALUES ($1, $2, $3)
       RETURNING id, name, cadence, expected_amount AS amount`,
      [name, cadence, amount]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to create income stream", error);
    res.status(500).json({ error: "Failed to create income stream" });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, amount, cadence } = req.body;

  if (!name || !amount || !cadence) {
    return res.status(400).json({ error: "name, amount, and cadence are required" });
  }

  try {
    const result = await pool.query(
      `UPDATE income_streams
       SET name = $1, cadence = $2, expected_amount = $3
       WHERE id = $4
       RETURNING id, name, cadence, expected_amount AS amount`,
      [name, cadence, amount, id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Income stream not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to update income stream", error);
    res.status(500).json({ error: "Failed to update income stream" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(`DELETE FROM income_streams WHERE id = $1 RETURNING id`, [
      id
    ]);

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Income stream not found" });
    }

    res.json({ id: result.rows[0].id });
  } catch (error) {
    console.error("Failed to delete income stream", error);
    res.status(500).json({ error: "Failed to delete income stream" });
  }
});

export default router;
