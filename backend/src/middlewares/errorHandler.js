import ApiError from '../utils/ApiError.js';

export const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) console.error('❌', err);

  res.status(statusCode).json({
    status: 'error',
    message: statusCode >= 500 ? 'Error interno del servidor' : err.message,
    ...(err.details && { details: err.details }),
  });
};
