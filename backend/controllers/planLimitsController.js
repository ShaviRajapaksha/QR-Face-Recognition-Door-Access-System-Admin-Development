const PlanLimits = require('../models/PlanLimits');

const getPlanLimits = async (req, res) => {
  try {
    const limits = await PlanLimits.find();
    res.json(limits);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch plan limits' });
  }
};

const updatePlanLimits = async (req, res) => {
  const { packageType } = req.params;
  const { maxAdmins, maxDoors, maxUsers } = req.body;

  try {
    const planLimit = await PlanLimits.findOneAndUpdate(
      { packageType },
      { maxAdmins, maxDoors, maxUsers },
      { new: true }
    );

    if (!planLimit) {
      return res.status(404).json({ error: 'Plan not found' });
    }

    res.json(planLimit);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update plan limits' });
  }
};

module.exports = { getPlanLimits, updatePlanLimits };
