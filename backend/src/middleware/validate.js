const { ZodError } = require('zod')
const { HttpError } = require('../utils/httpError')

function validate(schema) {
  return (req, _res, next) => {
    try {
      if (schema.body) req.body = schema.body.parse(req.body)
      if (schema.query) req.query = schema.query.parse(req.query)
      if (schema.params) req.params = schema.params.parse(req.params)
      return next()
    } catch (err) {
      if (err instanceof ZodError) {
        return next(new HttpError(400, 'Validation error', err.flatten()))
      }
      return next(err)
    }
  }
}

module.exports = { validate }

