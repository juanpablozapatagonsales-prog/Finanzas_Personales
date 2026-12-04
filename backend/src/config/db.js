
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

export const testConnection = async () => {
  try {
    const result = await pool.query('SELECT NOW()');

    console.log('Conexión exitosa a Neon PostgreSQL');
    console.log('Fecha del servidor:', result.rows[0].now);
  } catch (error) {
    console.error('Error conectando a Neon:', error.message);
  }
};

export default pool;
