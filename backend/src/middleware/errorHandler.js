class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;

  // Prisma: unique constraint violation (e.g. duplicate email)
  if (err.code === 'P2002') {
    statusCode = 409;
    const field = Array.isArray(err.meta?.target) ? err.meta.target[0] : err.meta?.target;
    message = `Duplicate value for field: ${field || 'unknown'}`;
  }

  // Prisma: record not found (e.g. update/delete on a missing row)
  if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found';
  }

  // Prisma: foreign key constraint failed (e.g. referencing a deleted user)
  if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid reference: related record does not exist';
  }

  // Prisma: malformed query input (e.g. invalid id format)
  if (err.name === 'PrismaClientValidationError') {
    statusCode = 400;
    message = 'Invalid request data';
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  res.status(statusCode).json({
    message,
    ...(details ? { details } : {}),
  });
}

module.exports = { ApiError, notFound, errorHandler };
