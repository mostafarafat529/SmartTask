/**
 * Builds an Express middleware that validates req.body against a Joi schema.
 * Unknown fields are rejected and the cleaned values are assigned back to req.body.
 */
export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    allowUnknown: false,
  })

  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      data: {
        errors: error.details.map((detail) => detail.message),
      },
    })
  }

  req.body = value
  next()
}
