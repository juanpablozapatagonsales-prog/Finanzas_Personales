import 'dotenv/config';
import app from './src/app.js';
import { testConnection } from './src/config/db.js';

if (!process.env.JWT_SECRET?.trim()) {
  throw new Error('JWT_SECRET debe estar configurado.');
}

const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
  await testConnection();
});
