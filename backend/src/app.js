import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./config/swagger.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/errorHandler.js";

import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import transactionsRoutes from "./modules/transactions/transactions.routes.js";
import categoriesRoutes from "./modules/categories/categories.routes.js";
import budgetsRoutes from "./modules/budgets/budgets.routes.js";

const app = express();

const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.NODE_ENV !== 'production') {
  configuredOrigins.push('http://localhost:5173');
}

const allowedOrigins = new Set(configuredOrigins);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    allowedHeaders: ['Authorization', 'Content-Type'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  }),
);

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

// Estado de la API.
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "API de Finanzas Personales funcionando correctamente",
  });
});

// Documentación Swagger.
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas de los módulos.
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionsRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/budgets", budgetsRoutes);

// Manejo de rutas y errores.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;