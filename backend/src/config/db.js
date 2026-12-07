import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL debe estar configurado.');
}

const databaseUrl = new URL(process.env.DATABASE_URL);
databaseUrl.searchParams.delete('sslmode');

const pool = new Pool({
  connectionString: databaseUrl.toString(),
  ssl: { rejectUnauthorized: false },
});

pool.on("error", (err) =>
  console.error("❌ Error inesperado en el pool de PostgreSQL:", err.message),
);

export const testConnection = async () => {
  try {
    const client = await pool.connect();
    const { rows } = await client.query("SELECT current_database() AS db");
    console.log(
      "✅ Conexión exitosa a PostgreSQL - Base de datos:",
      rows[0].db,
    );
    client.release();
  } catch (error) {
    console.error(
      "❌ Error conectando a PostgreSQL:",
      error.message || error.code || error,
    );
  }
};

export default pool;
