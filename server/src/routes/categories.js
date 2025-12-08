import { Router } from "express";
import pool from "../db/pool.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, group_name
       FROM categories
       ORDER BY group_name, name`
    );
    res.json({ categories: result.rows });
  } catch (error) {
    console.error("Failed to load categories", error);
    res.status(500).json({ error: "Failed to load categories" });
  }
});

router.post("/", async (req, res) => {
  const { name, groupName } = req.body;

  if (!name || !groupName) {
    return res.status(400).json({ error: "name and groupName are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO categories (name, group_name)
       VALUES ($1, $2)
       RETURNING id, name, group_name`,
      [name, groupName]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Failed to create category", error);
    res.status(500).json({ error: "Failed to create category" });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, groupName } = req.body;

  if (!name || !groupName) {
    return res.status(400).json({ error: "name and groupName are required" });
  }

  try {
    const result = await pool.query(
      `UPDATE categories
       SET name = $1, group_name = $2
       WHERE id = $3
       RETURNING id, name, group_name`,
      [name, groupName, id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to update category", error);
    res.status(500).json({ error: "Failed to update category" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(`DELETE FROM categories WHERE id = $1 RETURNING id`, [
      id
    ]);

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json({ id: result.rows[0].id });
  } catch (error) {
    console.error("Failed to delete category", error);
    res.status(500).json({ error: "Failed to delete category" });
  }
});

export default router;
