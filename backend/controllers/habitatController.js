const Habitat = require('../models/Habitat');
const Sensor = require('../models/Sensor');
const Alert = require('../models/Alert');

// Get all habitats
const getAllHabitats = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (type) query.habitatType = type;
    
    const habitats = await Habitat.find(query)
      .populate('sensors', 'name type isActive lastReading')
      .populate('alerts', 'title type severity status')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ updatedAt: -1 });
    
    const total = await Habitat.countDocuments(query);
    
    res.json({
      habitats,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get habitat by ID
const getHabitatById = async (req, res) => {
  try {
    const habitat = await Habitat.findById(req.params.id)
      .populate('sensors')
      .populate('alerts');
    
    if (!habitat) {
      return res.status(404).json({ message: 'Habitat not found' });
    }
    
    res.json(habitat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new habitat
const createHabitat = async (req, res) => {
  try {
    const habitat = new Habitat(req.body);
    await habitat.save();
    
    // Emit real-time update
    const io = req.app.get('io');
    io.emit('habitat-created', habitat);
    
    res.status(201).json(habitat);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update habitat
const updateHabitat = async (req, res) => {
  try {
    const habitat = await Habitat.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!habitat) {
      return res.status(404).json({ message: 'Habitat not found' });
    }
    
    // Update status based on scores
    await habitat.updateStatus();
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${habitat._id}`).emit('habitat-updated', habitat);
    
    res.json(habitat);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete habitat
const deleteHabitat = async (req, res) => {
  try {
    const habitat = await Habitat.findByIdAndDelete(req.params.id);
    
    if (!habitat) {
      return res.status(404).json({ message: 'Habitat not found' });
    }
    
    // Delete associated sensors and alerts
    await Sensor.deleteMany({ habitat: req.params.id });
    await Alert.deleteMany({ habitat: req.params.id });
    
    // Emit real-time update
    const io = req.app.get('io');
    io.emit('habitat-deleted', { id: req.params.id });
    
    res.json({ message: 'Habitat deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get habitat statistics
const getHabitatStats = async (req, res) => {
  try {
    const habitatId = req.params.id;
    
    const [habitat, sensors, alerts] = await Promise.all([
      Habitat.findById(habitatId),
      Sensor.find({ habitat: habitatId }),
      Alert.find({ habitat: habitatId })
    ]);
    
    if (!habitat) {
      return res.status(404).json({ message: 'Habitat not found' });
    }
    
    const stats = {
      habitat: {
        name: habitat.name,
        status: habitat.status,
        overallHealthScore: habitat.overallHealthScore,
        lastAssessment: habitat.lastAssessment
      },
      sensors: {
        total: sensors.length,
        active: sensors.filter(s => s.isActive).length,
        types: [...new Set(sensors.map(s => s.type))]
      },
      alerts: {
        total: alerts.length,
        active: alerts.filter(a => a.status === 'Active').length,
        critical: alerts.filter(a => a.severity === 'Critical').length
      },
      recentReadings: sensors
        .filter(s => s.readings.length > 0)
        .map(sensor => ({
          sensorId: sensor._id,
          name: sensor.name,
          type: sensor.type,
          lastReading: sensor.lastReading,
          isWithinThresholds: sensor.isWithinThresholds(sensor.lastReading.value)
        }))
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get habitats within radius
const getHabitatsInRadius = async (req, res) => {
  try {
    const { lat, lng, radius = 10000 } = req.query; // radius in meters
    
    const habitats = await Habitat.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      }
    }).populate('sensors', 'name type isActive lastReading');
    
    res.json(habitats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllHabitats,
  getHabitatById,
  createHabitat,
  updateHabitat,
  deleteHabitat,
  getHabitatStats,
  getHabitatsInRadius
};
