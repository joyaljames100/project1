const express = require('express');
const router = express.Router();
const {
  getAllHabitats,
  getHabitatById,
  createHabitat,
  updateHabitat,
  deleteHabitat,
  getHabitatStats,
  getHabitatsInRadius
} = require('../controllers/habitatController');

// GET /api/habitats - Get all habitats
router.get('/', getAllHabitats);

// GET /api/habitats/radius - Get habitats within radius
router.get('/radius', getHabitatsInRadius);

// GET /api/habitats/:id - Get habitat by ID
router.get('/:id', getHabitatById);

// GET /api/habitats/:id/stats - Get habitat statistics
router.get('/:id/stats', getHabitatStats);

// POST /api/habitats - Create new habitat
router.post('/', createHabitat);

// PUT /api/habitats/:id - Update habitat
router.put('/:id', updateHabitat);

// DELETE /api/habitats/:id - Delete habitat
router.delete('/:id', deleteHabitat);

module.exports = router;
