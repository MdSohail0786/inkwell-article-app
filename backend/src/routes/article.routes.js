const express = require('express');
const router = express.Router();

const {
  getArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  searchArticlesHandler,
  getSummary,
} = require('../controllers/article.controller');

const { protect, restrict } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validation.middleware');

// All article routes require authentication
router.use(protect);

// GET /api/articles/search?q=keyword  — must be before /:id to avoid conflict
router.get('/search', searchArticlesHandler);

// GET  /api/articles        — admin: all | user: own
// POST /api/articles        — user: create
router
  .route('/')
  .get(getArticles)
  .post(validate(schemas.createArticle), createArticle);

// GET    /api/articles/:id
// PUT    /api/articles/:id
// DELETE /api/articles/:id
router
  .route('/:id')
  .get(getArticle)
  .put(validate(schemas.updateArticle), updateArticle)
  .delete(deleteArticle);

// GET /api/articles/:id/summary — AI summary with Redis caching
router.get('/:id/summary', getSummary);

module.exports = router;
