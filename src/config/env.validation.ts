import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),

  PORT: Joi.number().default(3001),

  DATABASE_URL: Joi.string().required(),

  JWT_ACCESS_SECRET: Joi.string().required(),
  JWT_REFRESH_SECRET: Joi.string().required(),

  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('30d'),

  FRONTEND_URL: Joi.string().required(),

  GOOGLE_DRIVE_CLIENT_EMAIL: Joi.string().allow('').optional(),
  GOOGLE_DRIVE_PRIVATE_KEY: Joi.string().allow('').optional(),
  GOOGLE_DRIVE_ROOT_FOLDER_ID: Joi.string().allow('').optional(),
});