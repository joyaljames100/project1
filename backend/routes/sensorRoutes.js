const express = require('express');
const router = express.Router();
const {
  getAllSensors,
  getSensorById,
  createSensor,
  updateSensor,
  deleteSensor,
  addReading,
  getReadings,
  getSensorStats
} = require('../controllers/sensorController');

// GET /api/sensors - Get all sensors
router.get('/', getAllSensors);

// GET /api/sensors/:id - Get sensor by ID
router.get('/:id', getSensorById);

// GET /api/sensors/:id/readings - Get sensor readings
router.get('/:id/readings', getReadings);

// GET /api/sensors/:id/stats - Get sensor statistics
router.get('/:id/stats', getSensorStats);

// POST /api/sensors - Create new sensor
router.post('/', createSensor);

// POST /api/sensors/:id/reading - Add sensor reading
router.post('/:id/reading', addReading);

// PUT /api/sensors/:id - Update sensor
router.put('/:id', updateSensor);

// DELETE /api/sensors/:id - Delete sensor
router.delete('/:id', deleteSensor);

module.exports = router;
