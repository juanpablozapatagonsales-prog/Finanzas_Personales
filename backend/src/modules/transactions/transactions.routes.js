
import { Router } from "express";

import {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction
} from "./transactions.controller.js";

import { verifyToken } from "../auth/auth.middleware.js";

import validateRequest from "../../middlewares/validateRequest.js";

import {
  validateCreateTransaction,
  validateUpdateTransaction
} from "./transactions.schema.js";

const router = Router();

router.use(verifyToken);

/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: Gestión de ingresos y gastos
 */

/**
 * @swagger
 * /api/transactions:
 *   post:
 *     tags: [Transactions]
 *     summary: Registrar una transacción
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, date, categoryId]
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 50000
 *               type:
 *                 type: string
 *                 enum: [ingreso, gasto]
 *                 example: gasto
 *               description:
 *                 type: string
 *                 example: Compra de alimentos
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-04"
 *               categoryId:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       201:
 *         description: Transacción registrada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 *
 *   get:
 *     tags: [Transactions]
 *     summary: Consultar transacciones paginadas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 20
 *     responses:
 *       200:
 *         description: Lista de transacciones
 *       401:
 *         description: No autorizado
 *
 * /api/transactions/{id}:
 *   put:
 *     tags: [Transactions]
 *     summary: Actualizar una transacción
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 60000
 *               type:
 *                 type: string
 *                 enum: [ingreso, gasto]
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               categoryId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Transacción actualizada
 *       404:
 *         description: Transacción no encontrada
 *
 *   delete:
 *     tags: [Transactions]
 *     summary: Eliminar una transacción mediante baja lógica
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
 *         description: Transacción eliminada
 *       404:
 *         description: Transacción no encontrada
 */

router.post(
  "/",
  validateRequest(validateCreateTransaction),
  createTransaction
);

router.get("/", getTransactions);

router.put(
  "/:id",
  validateRequest(validateUpdateTransaction),
  updateTransaction
);

router.delete("/:id", deleteTransaction);

export default router;
