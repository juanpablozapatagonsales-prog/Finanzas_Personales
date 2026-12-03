import { Router } from 'express';
import authJwt from '../../middlewares/authJwt.js';
import { summary } from './dashboard.controller.js';

const router = Router();

/**
 * @openapi
 * tags:
 *   name: Dashboard
 *   description: Resumen analítico mensual
 * /api/dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Balance consolidado, KPIs y desglose por categorías del mes
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: month
 *         schema: { type: string, example: "2026-12" }
 *         description: Mes en formato YYYY-MM (por defecto, el mes actual)
 *     responses:
 *       200:
 *         description: Resumen del mes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 period:
 *                   type: object
 *                   properties:
 *                     month: { type: string, example: "2026-12" }
 *                     from: { type: string, example: "2026-12-01" }
 *                     to: { type: string, example: "2027-01-01" }
 *                 currency: { type: string, example: COP }
 *                 balance:
 *                   type: object
 *                   properties:
 *                     income: { type: number, example: 3500000 }
 *                     expense: { type: number, example: 1850000 }
 *                     net: { type: number, example: 1650000 }
 *                 kpis:
 *                   type: object
 *                   properties:
 *                     savingsRate: { type: number, example: 47.14 }
 *                     averageDailyExpense: { type: number, example: 59677.42 }
 *                     transactionCount: { type: integer, example: 23 }
 *                     baseBudget: { type: number, example: 2000000 }
 *                     baseBudgetUsedPercentage: { type: number, nullable: true, example: 92.5 }
 *                     categoriesOverBudget: { type: integer, example: 1 }
 *                     topExpenseCategory: { type: string, nullable: true, example: Alimentación }
 *                 categories:
 *                   type: object
 *                   properties:
 *                     expense:
 *                       type: array
 *                       items: { $ref: '#/components/schemas/CategoryBreakdown' }
 *                     income:
 *                       type: array
 *                       items: { $ref: '#/components/schemas/CategoryBreakdown' }
 *       400:
 *         description: Parámetro month inválido
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 *       401:
 *         description: Token ausente o inválido
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 * components:
 *   schemas:
 *     CategoryBreakdown:
 *       type: object
 *       properties:
 *         id: { type: integer }
 *         name: { type: string, example: Alimentación }
 *         color: { type: string, nullable: true, example: "#ff6b6b" }
 *         total: { type: number, example: 620000 }
 *         percentage: { type: number, description: "% sobre el total del tipo", example: 33.5 }
 *         monthlyLimit: { type: number, nullable: true, example: 500000 }
 *         budgetUsedPercentage: { type: number, nullable: true, example: 124 }
 *         overBudget: { type: boolean, example: true }
 */
router.get('/summary', authJwt, summary);

export default router;
