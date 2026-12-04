import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../../config/db.js";
import ApiError from "../../utils/ApiError.js";

const USER_FIELDS = `id, name, email, currency, base_budget AS "baseBudget"`;

export async function registerUser({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();

  const exists = await pool.query("SELECT id FROM users WHERE email = $1", [
    cleanEmail,
  ]);
  if (exists.rowCount > 0) {
    throw new ApiError(409, "Ya existe una cuenta con ese email");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const { rows } = await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING ${USER_FIELDS}`,
      [name.trim(), cleanEmail, passwordHash],
    );
    const user = rows[0];

    await client.query(
      `INSERT INTO categories (user_id, name, type, monthly_limit, color)
       VALUES
         ($1, 'Salario', 'income', NULL, '#2a9d6f'),
         ($1, 'Alimentación', 'expense', 600000, '#d1495b'),
         ($1, 'Transporte', 'expense', 400000, '#e0a526')`,
      [user.id],
    );

    await client.query("COMMIT");
    transactionStarted = false;
    return user;
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();

  const { rows } = await pool.query(
    `SELECT ${USER_FIELDS}, password_hash FROM users WHERE email = $1`,
    [cleanEmail],
  );
  const user = rows[0];

  // Mismo mensaje si falla el email o la clave: no revela qué cuentas existen.
  const valid = user && (await bcrypt.compare(password, user.password_hash));
  if (!valid) {
    throw new ApiError(401, "Email o contraseña incorrectos");
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  delete user.password_hash;
  return { token, user };
}

export async function getProfile(userId) {
  const { rows } = await pool.query(
    `SELECT ${USER_FIELDS} FROM users WHERE id = $1`,
    [userId],
  );
  if (rows.length === 0) throw new ApiError(404, "Usuario no encontrado");
  return rows[0];
}

export async function updateProfile(userId, { name, currency, baseBudget }) {
  const { rows } = await pool.query(
    `UPDATE users
        SET name        = COALESCE($2, name),
            currency    = COALESCE($3, currency),
            base_budget = COALESCE($4, base_budget)
      WHERE id = $1
      RETURNING ${USER_FIELDS}`,
    [
      userId,
      name !== undefined ? name.trim() : null,
      currency !== undefined ? currency.toUpperCase() : null,
      baseBudget !== undefined ? Number(baseBudget) : null,
    ],
  );
  if (rows.length === 0) throw new ApiError(404, "Usuario no encontrado");
  return rows[0];
}
