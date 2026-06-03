function errorHandler(err, _req, res, _next) {
  const status = Number(err.status || err.statusCode || 500)
  const message = err.message || 'Internal Server Error'
  const payload = {
    message,
    ...(err.details ? { details: err.details } : {}),
  }
  res.status(status).json(payload)
}

module.exports = { errorHandler }

