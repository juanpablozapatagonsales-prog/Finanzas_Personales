
import { Router } from "express";

import authJwt from "../../middlewares/authJwt.js";
import validateRequest from "../../middlewares/validateRequest.js";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  reassignCategoryTransactions,
} from "./categories.controller.js";

import {
  validateCreateCategory,
  validateUpdateCategory,
  validateReassignCategory,
} from "./categories.schema.js";

const router = Router();

// Todas las rutas requieren autenticación.
router.use(authJwt);

/**
 * @openapi
 * tags:
 *   - name: Categories
 *     description: Gestión de categorías personales
 *
 * components:
 *   schemas:
 *     CategoryInput:
 *       type: object
 *       required: [name, type]
 *       properties:
 *         name:
 *           type: string
 *           maxLength: 80
 *           example: Entretenimiento
 *         type:
 *           type: string
 *           enum: [income, expense, ingreso, gasto]
 *           example: expense
 *         monthlyLimit:
 *           type: number
 *           nullable: true
 *           example: 300000
 *         color:
 *           type: string
 *           nullable: true
 *           example: "#06B6C4"
 */

/**
 * @openapi
 * /api/categories:
 *   get:
 *     tags: [Categories]
 *     summary: Listar categorías del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Categorías obtenidas correctamente
 *       401:
 *         description: Token ausente o inválido
 *
 *   post:
 *     tags: [Categories]
 *     summary: Crear una categoría
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CategoryInput'
 *           example:
 *             name: Entretenimiento
 *             type: expense
 *             monthlyLimit: 300000
 *             color: "#06B6C4"
 *     responses:
 *       201:
 *         description: Categoría creada correctamente
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: Ya existe una categoría con ese nombre y tipo
 *       401:
 *         description: No autorizado
 *
 * /api/categories/{id}:
 *   put:
 *     tags: [Categories]
 *     summary: Actualizar una categoría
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
 *             $ref: '#/components/schemas/CategoryInput'
 *           example:
 *             name: Ocio y entretenimiento
 *             monthlyLimit: 350000
 *             color: "#087E9B"
 *     responses:
 *       200:
 *         description: Categoría actualizada correctamente
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Categoría no encontrada
 *       409:
 *         description: Conflicto con una categoría o sus movimientos
 *
 *   delete:
 *     tags: [Categories]
 *     summary: Eliminar una categoría sin movimientos asociados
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
 *         description: Categoría eliminada correctamente
 *       404:
 *         description: Categoría no encontrada
 *       409:
 *         description: La categoría tiene movimientos asociados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string, example: Esta categoría tiene 3 movimientos asociados. }
 *                 transactionsCount: { type: integer, example: 3 }
 *
 * /api/categories/{id}/reassign:
 *   patch:
 *     tags: [Categories]
 *     summary: Reasignar los movimientos a otra categoría del mismo tipo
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
 *             required: [targetCategoryId]
 *             properties:
 *               targetCategoryId:
 *                 type: integer
 *                 minimum: 1
 *     responses:
 *       200:
 *         description: Movimientos reasignados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 movedCount: { type: integer }
 *       400:
 *         description: El destino es inválido o las categorías son de distinto tipo
 *       404:
 *         description: Categoría origen o destino no encontrada para el usuario
 */

router.get("/", getCategories);

router.post(
  "/",
  validateRequest(validateCreateCategory),
  createCategory,
);

router.put(
  "/:id",
  validateRequest(validateUpdateCategory),
  updateCategory,
);

router.patch(
  "/:id/reassign",
  validateRequest(validateReassignCategory),
  reassignCategoryTransactions,
);

router.delete("/:id", deleteCategory);

export default router;
