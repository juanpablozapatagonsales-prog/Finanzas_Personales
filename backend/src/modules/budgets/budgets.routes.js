
import { Router } from "express";

import authJwt from "../../middlewares/authJwt.js";
import validateRequest from "../../middlewares/validateRequest.js";

import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "./budgets.controller.js";

import {
  validateCreateBudget,
  validateUpdateBudget,
} from "./budgets.schema.js";

const router = Router();

// Todas las rutas requieren autenticación.
router.use(authJwt);

/**
 * @openapi
 * tags:
 *   - name: Budgets
 *     description: Gestión de presupuestos mensuales
 *
 * components:
 *   schemas:
 *     BudgetInput:
 *       type: object
 *       required: [categoryId, month, amount]
 *       properties:
 *         categoryId:
 *           type: integer
 *           example: 25
 *         month:
 *           type: string
 *           format: date
 *           description: Mes del presupuesto en formato YYYY-MM
 *           example: "2026-12"
 *         amount:
 *           type: number
 *           minimum: 0
 *           example: 600000
 */

/**
 * @openapi
 * /api/budgets:
 *   get:
 *     tags: [Budgets]
 *     summary: Consultar presupuestos del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: month
 *         schema:
 *           type: string
 *           pattern: '^\d{4}-(0[1-9]|1[0-2])$'
 *         example: "2026-12"
 *         description: Filtrar por mes (opcional)
 *     responses:
 *       200:
 *         description: Presupuestos obtenidos correctamente
 *       400:
 *         description: Formato de mes inválido
 *       401:
 *         description: Token ausente o inválido
 *
 *   post:
 *     tags: [Budgets]
 *     summary: Crear un presupuesto mensual
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BudgetInput'
 *           example:
 *             categoryId: 25
 *             month: "2026-12"
 *             amount: 600000
 *     responses:
 *       201:
 *         description: Presupuesto creado correctamente
 *       400:
 *         description: Datos inválidos o categoría no permitida
 *       409:
 *         description: Ya existe un presupuesto para esa categoría y mes
 *       401:
 *         description: No autorizado
 *
 * /api/budgets/{id}:
 *   put:
 *     tags: [Budgets]
 *     summary: Actualizar el monto de un presupuesto
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *                 minimum: 0
 *                 example: 750000
 *     responses:
 *       200:
 *         description: Presupuesto actualizado correctamente
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Presupuesto no encontrado
 *       401:
 *         description: No autorizado
 *
 *   delete:
 *     tags: [Budgets]
 *     summary: Eliminar un presupuesto
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Presupuesto eliminado correctamente
 *       404:
 *         description: Presupuesto no encontrado
 *       401:
 *         description: No autorizado
 */

router.get("/", getBudgets);

router.post(
  "/",
  validateRequest(validateCreateBudget),
  createBudget,
);

router.put(
  "/:id",
  validateRequest(validateUpdateBudget),
  updateBudget,
);

router.delete("/:id", deleteBudget);

export default router;
