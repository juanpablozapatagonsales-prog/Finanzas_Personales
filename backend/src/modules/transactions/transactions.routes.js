import { Router } from 'express';
import {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction
} from './transactions.controller.js';
import { verifyToken } from '../auth/auth.middleware.js';

const router = Router();

router.use(verifyToken);

/**
 * @openapi
 * components:
 *   schemas:
 *     TransactionInput:
 *       type: object
 *       required:
 *         - amount
 *         - type
 *         - date
 *         - categoryId
 *       properties:
 *         amount:
 *           type: number
 *           example: 45000
 *         type:
 *           type: string
 *           enum: [ingreso, gasto, income, expense]
 *           example: gasto
 *         description:
 *           type: string
 *           nullable: true
 *           example: Almuerzo y transporte
 *         date:
 *           type: string
 *           format: date
 *           example: "2026-12-04"
 *         categoryId:
 *           type: integer
 *           example: 2
 *     TransactionResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 15
 *         user_id:
 *           type: integer
 *           example: 1
 *         category_id:
 *           type: integer
 *           example: 2
 *         category_name:
 *           type: string
 *           example: Alimentación
 *         type:
 *           type: string
 *           enum: [income, expense]
 *           example: expense
 *         amount:
 *           type: string
 *           example: "45000.00"
 *         description:
 *           type: string
 *           nullable: true
 *           example: Almuerzo y transporte
 *         transaction_date:
 *           type: string
 *           format: date
 *           example: "2026-12-04"
 *         deleted_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: null
 *         created_at:
 *           type: string
 *           format: date-time
 *           example: "2026-12-04T16:00:00.000Z"
 */

/**
 * @openapi
 * /api/transactions:
 *   post:
 *     summary: Registrar una transacción (ingreso o gasto)
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionInput'
 *           examples:
 *             gastoEjemplo:
 *               value:
 *                 amount: 45000
 *                 type: gasto
 *                 description: Almuerzo y transporte
 *                 date: "2026-12-04"
 *                 categoryId: 2
 *             ingresoEjemplo:
 *               value:
 *                 amount: 2500000
 *                 type: ingreso
 *                 description: Pago mensual
 *                 date: "2026-12-01"
 *                 categoryId: 1
 *     responses:
 *       201:
 *         description: Transacción registrada correctamente
 *       400:
 *         description: Error de validación o categoría inválida/ajena
 *       401:
 *         description: No autorizado
 *   get:
 *     summary: Listar transacciones del usuario autenticado (paginado)
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Cantidad de registros por página (máximo 100)
 *     responses:
 *       200:
 *         description: Listado paginado de transacciones
 *       401:
 *         description: No autorizado
 */
router.post('/', createTransaction);
router.get('/', getTransactions);

/**
 * @openapi
 * /api/transactions/{id}:
 *   put:
 *     summary: Actualizar una transacción existente
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 15
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TransactionInput'
 *           example:
 *             amount: 52000
 *             type: gasto
 *             description: Mercado semanal actualizado
 *             date: "2026-12-04"
 *             categoryId: 2
 *     responses:
 *       200:
 *         description: Transacción actualizada correctamente
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Transacción no encontrada
 *   delete:
 *     summary: Eliminar una transacción (baja lógica)
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 15
 *     responses:
 *       200:
 *         description: Transacción eliminada correctamente
 *       404:
 *         description: Transacción no encontrada
 */
router.put('/:id', updateTransaction);
router.delete('/:id', deleteTransaction);

export default router