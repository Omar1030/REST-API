const errorMiddleware = (err, req, res, next) => {
  err.statusCode = err.statusCode || 400;
  return res.status(err.statusCode).json({
    statusCode: err.statusCode,
    status: err.status,
    message: err.message,
    stack: err.stack,
  });
};

export default errorMiddleware;
