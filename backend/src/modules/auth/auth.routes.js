import { Router } from "express";
import authJwt from "../../middlewares/authJwt.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  validateRegister,
  validateLogin,
  validateProfile,
} from "./auth.schema.js";
import { register, login, profile, editProfile } from "./auth.controller.js";

const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Registrar un usuario nuevo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: Juan Pérez }
 *               email: { type: string, example: juan@correo.com }
 *               password: { type: string, example: Clave12345 }
 *     responses:
 *       201: { description: Usuario creado }
 *       400: { description: Datos inválidos }
 *       409: { description: El email ya existe }
 */
router.post("/register", validateRequest(validateRegister), register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Iniciar sesión (devuelve un token JWT)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: juan@correo.com }
 *               password: { type: string, example: Clave12345 }
 *     responses:
 *       200: { description: Sesión iniciada, devuelve token y usuario }
 *       400: { description: Datos inválidos }
 *       401: { description: Email o contraseña incorrectos }
 */
router.post("/login", validateRequest(validateLogin), login);

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     tags: [Auth]
 *     summary: Ver mi perfil
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Perfil del usuario }
 *       401: { description: Token no proporcionado o inválido }
 *   put:
 *     tags: [Auth]
 *     summary: Actualizar nombre, moneda y presupuesto base
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string, example: Juan Pérez }
 *               currency: { type: string, example: COP }
 *               baseBudget: { type: number, example: 2500000 }
 *     responses:
 *       200: { description: Perfil actualizado }
 *       400: { description: Datos inválidos }
 *       401: { description: Token no proporcionado o inválido }
 */
router.get("/profile", authJwt, profile);
router.put("/profile", authJwt, validateRequest(validateProfile), editProfile);

export default router;
