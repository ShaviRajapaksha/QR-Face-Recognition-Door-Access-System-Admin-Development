const ApiToken = require('../models/apiToken');

// Middleware to authenticate API tokens
const apiTokenAuth = async (req, res, next) => {
  try {
    // Check if token exists in headers
    const token = req.headers['x-api-key'];
    
    if (!token) {
      return res.status(401).json({ message: 'API token is required' });
    }

    // Find the token in the database
    const apiToken = await ApiToken.findOne({ token: token });

    if (!apiToken) {
      return res.status(401).json({ message: 'Invalid API token' });
    }

    // Check if token is revoked
    if (apiToken.revoked) {
      return res.status(401).json({ message: 'API token has been revoked' });
    }

    // Check for expiration only if expiresAt is set
    if (apiToken.expiresAt && new Date() > new Date(apiToken.expiresAt)) {
      return res.status(401).json({ message: 'API token has expired' });
    }

    // Token is valid, proceed
    next();
  } catch (error) {
    return res.status(500).json({ message: 'Error validating API token', error: error.message });
  }
};

module.exports = apiTokenAuth;
