
import pool from '../../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// REGISTRO
export const register = async (req, res) => {
  try {
    const { name, email, password, currency, base_budget } = req.body;

    if (!name || !email || !password || !currency || base_budget === undefined) {
      return res.status(400).json({
        message: 'Todos los campos son obligatorios'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'La contraseña debe tener mínimo 6 caracteres'
      });
    }

    if (Number.isNaN(Number(base_budget)) || Number(base_budget) < 0) {
      return res.status(400).json({
        message: 'El presupuesto debe ser un número igual o mayor a cero'
      });
    }

    if (String(currency).length !== 3) {
      return res.status(400).json({
        message: 'La moneda debe tener un código de 3 letras'
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    const existe = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [emailNormalizado]
    );

    if (existe.rows.length > 0) {
      return res.status(409).json({
        message: 'Este correo ya está registrado'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const resultado = await pool.query(
      `INSERT INTO users
       (name, email, password_hash, currency, base_budget)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, currency, base_budget`,
      [
        name.trim(),
        emailNormalizado,
        passwordHash,
        currency.toUpperCase(),
        base_budget
      ]
    );

    const user = resultado.rows[0];

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return res.status(201).json({
      message: 'Usuario registrado correctamente',
      token,
      user
    });

  } catch (error) {
    console.error('Error en registro:', error.message);

    return res.status(500).json({
      message: 'Error al registrar usuario'
    });
  }
};

// INICIO DE SESIÓN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Correo y contraseña son obligatorios'
      });
    }

    const resultado = await pool.query(
      `SELECT id, name, email, password_hash, currency, base_budget
       FROM users
       WHERE email = $1`,
      [email.trim().toLowerCase()]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        message: 'Credenciales incorrectas'
      });
    }

    const user = resultado.rows[0];

    const passwordValida = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordValida) {
      return res.status(401).json({
        message: 'Credenciales incorrectas'
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return res.json({
      message: 'Inicio de sesión exitoso',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        currency: user.currency,
        base_budget: user.base_budget
      }
    });

  } catch (error) {
    console.error('Error en login:', error.message);

    return res.status(500).json({
      message: 'Error al iniciar sesión'
    });
  }
};

// CONSULTAR USUARIO AUTENTICADO
export const getMe = async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT id, name, email, currency, base_budget
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        message: 'Usuario no encontrado'
      });
    }

    return res.json({ user: resultado.rows[0] });

  } catch (error) {
    console.error('Error consultando usuario:', error.message);

    return res.status(500).json({
      message: 'Error al consultar usuario'
    });
  }
};
