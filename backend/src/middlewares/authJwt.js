import jwt from 'jsonwebtoken';
import ApiError from '../utils/ApiError.js';

// Verifica "Authorization: Bearer <token>" y deja el usuario en req.user.
// El payload del token debe incluir { id }.
export default function authJwt(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'Token no proporcionado'));
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id ?? payload.sub };
    next();
  } catch {
    next(new ApiError(401, 'Token inválido o expirado'));
  }
}
