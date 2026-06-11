const express = require('express');
const router = express.Router();

const { signup, login, getMe } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validation.middleware');

// POST /api/auth/signup
router.post('/signup', validate(schemas.signup), signup);

// POST /api/auth/login
router.post('/login', validate(schemas.login), login);

// GET /api/auth/me  (protected)
router.get('/me', protect, getMe);

module.exports = router;
