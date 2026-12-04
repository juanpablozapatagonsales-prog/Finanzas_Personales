
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./config/swagger.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import transactionsRoutes from "./modules/transactions/transactions.routes.js";
// Pendiente hasta que el compañero suba categories.routes.js:
// import categoriesRoutes from "./modules/categories/categories.routes.js";
import categoriesRoutes from "./modules/categories/categories.routes.js";

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(",") || true
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "API de Finanzas Personales funcionando correctamente"
  });
});

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/api/auth", authRoutes);
// app.use("/api/categories", categoriesRoutes);
app.use("/api/transactions", transactionsRoutes);
app.use("/api/transactions", transactionsRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;