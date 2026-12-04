import pool from "../../config/db.js";

export async function getCategoriesByUser(userId) {
  const { rows } = await pool.query(
    `SELECT id, name, type, color
     FROM categories
     WHERE user_id = $1
     ORDER BY type, name`,
    [userId],
  );

  return rows;
}
