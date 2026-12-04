
import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Debes iniciar sesión para continuar'
      });
    }

    const token = authorization.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id
    };

    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Token inválido o expirado'
    });
  }
};
