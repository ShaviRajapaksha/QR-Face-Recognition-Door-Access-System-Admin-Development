const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const { createToken, getAllTokens, revokeToken } = require('../controllers/apiTokenController');

// Generate a new API token (SuperAdmin only)
router.post('/', authMiddleware, roleMiddleware(['SuperAdmin']), createToken);

// Get all API tokens (SuperAdmin only)
router.get('/', authMiddleware, roleMiddleware(['SuperAdmin']), getAllTokens);

// Revoke an API token (SuperAdmin only)
router.patch('/:id/revoke', authMiddleware, roleMiddleware(['SuperAdmin']), revokeToken);

module.exports = router;
