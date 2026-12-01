import express from 'express';
import cors from 'cors';

const app = express();

// Middlewares globales
app.use(cors()); // Permite peticiones desde el frontend en React
app.use(express.json()); // Permite leer JSON en el body de las peticiones

// Ruta de prueba inicial
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'API de Finanzas Personales funcionando correctamente' 
  });
});

export default app;