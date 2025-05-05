const express = require('express');
const { getRecentAccessDoors, deleteAllAccessRecords, deleteAllAccessRecordsByCompanyId } = require('../controllers/historyController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

// Get recent access doors
router.get('/recent-access', authMiddleware, roleMiddleware(['Admin']), getRecentAccessDoors);

// Delete all history records for a company
router.delete('/delete-all', authMiddleware, roleMiddleware(['Admin']), deleteAllAccessRecords);
router.delete('/delete-all/:companyId', authMiddleware, roleMiddleware(['SuperAdmin']), deleteAllAccessRecordsByCompanyId);

module.exports = router;