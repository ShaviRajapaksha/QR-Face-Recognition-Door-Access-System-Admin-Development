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

// Initialize default values if none exist
const initializeDefaults = async () => {
  const defaults = [
    {
      packageType: 'Starter',
      maxAdmins: 5,
      maxDoors: 25,
      maxUsers: 50
    },
    {
      packageType: 'Essential',
      maxAdmins: 20,
      maxDoors: 150,
      maxUsers: 300
    },
    {
      packageType: 'Premium',
      maxAdmins: 20,
      maxDoors: 150,
      maxUsers: 300
    }
  ];

  for (const plan of defaults) {
    const exists = await PlanLimits.findOne({ packageType: plan.packageType });
    if (!exists) {
      await PlanLimits.create(plan);
    }
  }
};

initializeDefaults();

module.exports = PlanLimits;
