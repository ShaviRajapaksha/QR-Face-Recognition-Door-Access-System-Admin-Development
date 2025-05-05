const mongoose = require('mongoose');

const planLimitsSchema = new mongoose.Schema({
  packageType: {
    type: String,
    required: true,
    enum: ['Starter', 'Essential', 'Premium']
  },
  maxAdmins: {
    type: Number,
    required: true
  },
  maxDoors: {
    type: Number,
    required: true
  },
  maxUsers: {
    type: Number,
    required: true
  }
}, { timestamps: true });

const PlanLimits = mongoose.model('PlanLimits', planLimitsSchema);

module.exports = PlanLimits;
