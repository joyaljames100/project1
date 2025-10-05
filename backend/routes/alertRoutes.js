const express = require('express');
const router = express.Router();
const {
  getAllAlerts,
  getAlertById,
  createAlert,
  updateAlert,
  acknowledgeAlert,
  resolveAlert,
  dismissAlert,
  getHabitatsAlerts,
  getAlertStats,
  getRecentAlerts
} = require('../controllers/alertController');

// GET /api/alerts - Get all alerts
router.get('/', getAllAlerts);

// GET /api/alerts/recent - Get recent alerts
router.get('/recent', getRecentAlerts);

// GET /api/alerts/:id - Get alert by ID
router.get('/:id', getAlertById);

// GET /api/alerts/habitat/:habitatId - Get alerts for specific habitat
router.get('/habitat/:habitatId', getHabitatsAlerts);

// GET /api/alerts/habitat/:habitatId/stats - Get alert statistics for habitat
router.get('/habitat/:habitatId/stats', getAlertStats);

// POST /api/alerts - Create new alert
router.post('/', createAlert);

// PUT /api/alerts/:id - Update alert
router.put('/:id', updateAlert);

// POST /api/alerts/:id/acknowledge - Acknowledge alert
router.post('/:id/acknowledge', acknowledgeAlert);

// POST /api/alerts/:id/resolve - Resolve alert
router.post('/:id/resolve', resolveAlert);

// POST /api/alerts/:id/dismiss - Dismiss alert
router.post('/:id/dismiss', dismissAlert);

module.exports = router;
