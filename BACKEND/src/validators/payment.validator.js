import Joi from 'joi';

export const createPaymentSchema = Joi.object({
  order: Joi.string().required(),
  method: Joi.string().valid('cod', 'wallet').required()
});
