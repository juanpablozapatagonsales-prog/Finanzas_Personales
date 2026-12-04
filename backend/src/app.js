
import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes.js';
import transactionRoutes from './modules/transactions/transactions.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'API de Finanzas Personales funcionando correctamente'
  });
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

export default app;
