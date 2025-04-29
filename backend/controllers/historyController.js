const History = require('../models/History');
const User = require('../models/User');

// Fetch recent access doors
const getRecentAccessDoors = async (req, res) => {
  try {
    console.log('Fetching recent access doors'); // Log the action

    // Find the recent access records for the admin's company and populate user details
    const recentAccess = await History.find({ company: req.companyId })
      .sort({ entryTime: -1 })
      .limit(50)
      .populate('user', 'firstName lastName'); // Populate user with first name and last name

    if (!recentAccess) {
      return res.status(404).json({ error: 'No recent access records found' });
    }

    console.log('Fetched recent access doors:', recentAccess); // Log the fetched records
    res.status(200).json(recentAccess);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Error fetching recent access doors' });
  }
};

const deleteAllAccessRecords = async (req, res) => {
  try {
    if (!req.companyId) {
      console.error("Company ID is undefined. Ensure middleware is setting it correctly.");
      return res.status(400).json({ error: "Company ID is missing." });
    }

    const result = await History.deleteMany({ company: req.companyId });

    console.log(`Deleted ${result.deletedCount} access records for company: ${req.companyId}`); // Log the deletion
    res.status(200).json({
      message: 'All access records deleted successfully',
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Error deleting access records:", error);
    res.status(500).json({ error: 'Error deleting access records' });
  }
};

const deleteAllAccessRecordsByCompanyId = async (req, res) => {
  try {
    const { companyId } = req.params;

    if (!companyId) {
      return res.status(400).json({ error: 'Company ID is required' });
    }

    const result = await History.deleteMany({ company: companyId });

    console.log(`Deleted ${result.deletedCount} access records for company: ${companyId}`); // Log the deletion
    res.status(200).json({
      message: 'All access records deleted successfully',
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Error deleting access records:", error);
    res.status(500).json({ error: 'Error deleting access records' });
  }
};

module.exports = { getRecentAccessDoors, deleteAllAccessRecords, deleteAllAccessRecordsByCompanyId };