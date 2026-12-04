import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

// Render/Supabase/Neon entregan DATABASE_URL; en local se usan las variables DB_*
const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
      },
);

// SSL en la nube (DB_SSL=true). Render exige SSL para conexiones externas.
if (process.env.DB_SSL === "true") {
  pool.options.ssl = { rejectUnauthorized: false };
}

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
