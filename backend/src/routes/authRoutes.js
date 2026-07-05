const express = require('express');
const { login, getProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { loginLimiter } = require('../middleware/rateLimiter');
const { loginValidator } = require('../validators/authValidator');

const router = express.Router();

// Public route with rate limiting and request payload validation
router.post('/login', loginLimiter, loginValidator, login);

// Protected profile route
router.get('/profile', protect, getProfile);

module.exports = router;
