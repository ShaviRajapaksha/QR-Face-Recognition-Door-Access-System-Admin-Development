const ApiToken = require('../models/apiToken');
const crypto = require('crypto');

// Generate a new API token
const createToken = async (req, res) => {
  try {
    const { expiresAt, note } = req.body;
    
    // Generate a random token
    const token = crypto.randomBytes(32).toString('hex');
    
    // Create the token document - expiresAt is now optional
    const tokenData = {
      token,
      note: note || ''
    };

    // Only add expiresAt if it's provided and valid
    if (expiresAt) {
      try {
        const expDate = new Date(expiresAt);
        if (!isNaN(expDate.getTime())) {
          tokenData.expiresAt = expDate;
        }
      } catch (error) {
        console.log('Invalid date format, skipping expiresAt');
      }
    }
    
    const apiToken = new ApiToken(tokenData);
    await apiToken.save();
    
    return res.status(201).json({
      message: 'API token created successfully',
      token: apiToken
    });
  } catch (error) {
    console.error('Error creating API token:', error);
    return res.status(500).json({ message: 'Error creating API token', error: error.message });
  }
};

// Get all API tokens
const getAllTokens = async (req, res) => {
  try {
    const tokens = await ApiToken.find().sort({ createdAt: -1 });
    return res.status(200).json(tokens);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching API tokens', error: error.message });
  }
};

// Revoke an API token
const revokeToken = async (req, res) => {
  try {
    const token = await ApiToken.findById(req.params.id);
    
    if (!token) {
      return res.status(404).json({ message: 'Token not found' });
    }
    
    token.revoked = true;
    await token.save();
    
    return res.status(200).json({ message: 'Token revoked successfully', token });
  } catch (error) {
    return res.status(500).json({ message: 'Error revoking token', error: error.message });
  }
};

module.exports = {
  createToken,
  getAllTokens,
  revokeToken
};
