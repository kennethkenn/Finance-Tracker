import { Router } from "express";
import pool from "../db/pool.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, target_amount AS target, current_amount AS current
       FROM savings_goals
       ORDER BY id`
    );
    res.json({ goals: result.rows });
  } catch (error) {
    console.error("Failed to load savings goals", error);
    res.status(500).json({ error: "Failed to load savings goals" });
  }
});

router.post("/", async (req, res) => {
  const { name, target, current } = req.body;

  if (!name || !target) {
    return res.status(400).json({ error: "name and target are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO savings_goals (name, target_amount, current_amount)
       VALUES ($1, $2, $3)
       RETURNING id, name, target_amount AS target, current_amount AS current`,
      [name, target, current || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to create savings goal", error);
    res.status(500).json({ error: "Failed to create savings goal" });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, target, current } = req.body;

  if (!name || !target) {
    return res.status(400).json({ error: "name and target are required" });
  }

  try {
    const result = await pool.query(
      `UPDATE savings_goals
       SET name = $1, target_amount = $2, current_amount = $3
       WHERE id = $4
       RETURNING id, name, target_amount AS target, current_amount AS current`,
      [name, target, current || 0, id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Goal not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to update goal", error);
    res.status(500).json({ error: "Failed to update goal" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(`DELETE FROM savings_goals WHERE id = $1 RETURNING id`, [
      id
    ]);

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Goal not found" });
    }

    res.json({ id: result.rows[0].id });
  } catch (error) {
    console.error("Failed to delete goal", error);
    res.status(500).json({ error: "Failed to delete goal" });
  }
});

export default router;
