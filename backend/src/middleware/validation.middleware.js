const Joi = require('joi');

/**
 * Generic validation middleware factory.
 * @param {Joi.Schema} schema - Joi schema to validate against
 * @param {string} source - 'body' | 'query' | 'params'
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error } = schema.validate(req[source], { abortEarly: false });
    if (error) {
      const messages = error.details.map((d) => d.message).join(', ');
      return res.status(400).json({ error: messages });
    }
    next();
  };
};

// ─── Auth Schemas ─────────────────────────────────────────────────────────────
const signupSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin').optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// ─── Article Schemas ──────────────────────────────────────────────────────────
const createArticleSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  content: Joi.string().min(10).required(),
});

const updateArticleSchema = Joi.object({
  title: Joi.string().min(3).max(200).optional(),
  content: Joi.string().min(10).optional(),
}).min(1); // At least one field required

module.exports = {
  validate,
  schemas: {
    signup: signupSchema,
    login: loginSchema,
    createArticle: createArticleSchema,
    updateArticle: updateArticleSchema,
  },
};
