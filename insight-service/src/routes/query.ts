import type { ServerRoute } from '@hapi/hapi'
import Joi from 'joi'
import { queryHandler } from '../handlers/queryHandler.js'

export const queryRoute: ServerRoute = {
  method: 'POST',
  path: '/query',
  handler: queryHandler,
  options: {
    payload: {
      parse: true,
      allow: 'application/json',
    },
    validate: {
      payload: Joi.object({
        query: Joi.string().required().messages({
          'string.base': 'Query must be a string',
          'any.required': 'Query is required',
          'string.empty': 'Query cannot be empty',
        }),
      }),
      failAction: (request, h, err) => {
        const validationError = err as Joi.ValidationError
        return h
          .response({
            error: 'Validation error',
            details: validationError?.details,
          })
          .code(400)
          .takeover()
      },
    },
  },
}
