import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log(
      '✅ Conexión exitosa a MySQL (XAMPP) - Base de datos:',
      process.env.DB_NAME,
    );
    connection.release();
  } catch (error) {
    const detail =
      error instanceof Error
        ? error.message || error.code || error.name
        : String(error);
    console.error('❌ Error conectando a MySQL:', detail);
  }
};

export default pool;
