const mongoose = require('mongoose');

const apiTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: true // Changed back to required
  },
  revoked: {
    type: Boolean,
    default: false
  },
  note: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('ApiToken', apiTokenSchema);
