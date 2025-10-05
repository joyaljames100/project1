const Sensor = require('../models/Sensor');
const Habitat = require('../models/Habitat');
const Alert = require('../models/Alert');

// Get all sensors
const getAllSensors = async (req, res) => {
  try {
    const { page = 1, limit = 10, habitat, type, isActive } = req.query;
    const query = {};
    
    if (habitat) query.habitat = habitat;
    if (type) query.type = type;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    const sensors = await Sensor.find(query)
      .populate('habitat', 'name location status')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ updatedAt: -1 });
    
    const total = await Sensor.countDocuments(query);
    
    res.json({
      sensors,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get sensor by ID
const getSensorById = async (req, res) => {
  try {
    const sensor = await Sensor.findById(req.params.id).populate('habitat');
    
    if (!sensor) {
      return res.status(404).json({ message: 'Sensor not found' });
    }
    
    res.json(sensor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new sensor
const createSensor = async (req, res) => {
  try {
    const sensor = new Sensor(req.body);
    await sensor.save();
    
    // Add sensor to habitat
    await Habitat.findByIdAndUpdate(
      sensor.habitat,
      { $push: { sensors: sensor._id } }
    );
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${sensor.habitat}`).emit('sensor-created', sensor);
    
    res.status(201).json(sensor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update sensor
const updateSensor = async (req, res) => {
  try {
    const sensor = await Sensor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!sensor) {
      return res.status(404).json({ message: 'Sensor not found' });
    }
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${sensor.habitat}`).emit('sensor-updated', sensor);
    
    res.json(sensor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete sensor
const deleteSensor = async (req, res) => {
  try {
    const sensor = await Sensor.findByIdAndDelete(req.params.id);
    
    if (!sensor) {
      return res.status(404).json({ message: 'Sensor not found' });
    }
    
    // Remove sensor from habitat
    await Habitat.findByIdAndUpdate(
      sensor.habitat,
      { $pull: { sensors: sensor._id } }
    );
    
    // Delete associated alerts
    await Alert.deleteMany({ sensor: sensor._id });
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${sensor.habitat}`).emit('sensor-deleted', { id: sensor._id });
    
    res.json({ message: 'Sensor deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add sensor reading
const addReading = async (req, res) => {
  try {
    const { value, quality = 'Good' } = req.body;
    const sensor = await Sensor.findById(req.params.id);
    
    if (!sensor) {
      return res.status(404).json({ message: 'Sensor not found' });
    }
    
    // Add reading
    await sensor.addReading(value, quality);
    
    // Check thresholds and create alert if needed
    if (!sensor.isWithinThresholds(value)) {
      const threshold = value < sensor.minThreshold ? sensor.minThreshold : sensor.maxThreshold;
      const type = value < sensor.minThreshold ? 'minimum' : 'maximum';
      
      await Alert.createThresholdAlert(sensor, value, threshold, type);
    }
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${sensor.habitat}`).emit('sensor-reading', {
      sensorId: sensor._id,
      value,
      timestamp: new Date(),
      isWithinThresholds: sensor.isWithinThresholds(value)
    });
    
    res.json({ 
      message: 'Reading added successfully',
      reading: {
        value,
        timestamp: new Date(),
        isWithinThresholds: sensor.isWithinThresholds(value)
      }
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get sensor readings
const getReadings = async (req, res) => {
  try {
    const { hours = 24, limit = 100 } = req.query;
    const sensor = await Sensor.findById(req.params.id);
    
    if (!sensor) {
      return res.status(404).json({ message: 'Sensor not found' });
    }
    
    const recentReadings = sensor.getRecentReadings(parseInt(hours));
    const limitedReadings = recentReadings.slice(-parseInt(limit));
    
    res.json({
      sensor: {
        id: sensor._id,
        name: sensor.name,
        type: sensor.type,
        unit: sensor.unit
      },
      readings: limitedReadings,
      total: recentReadings.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get sensor statistics
const getSensorStats = async (req, res) => {
  try {
    const sensor = await Sensor.findById(req.params.id);
    
    if (!sensor) {
      return res.status(404).json({ message: 'Sensor not found' });
    }
    
    const readings = sensor.readings;
    const recentReadings = sensor.getRecentReadings(24);
    
    const stats = {
      sensor: {
        id: sensor._id,
        name: sensor.name,
        type: sensor.type,
        unit: sensor.unit,
        isActive: sensor.isActive
      },
      current: {
        value: sensor.lastReading.value,
        timestamp: sensor.lastReading.timestamp,
        isWithinThresholds: sensor.isWithinThresholds(sensor.lastReading.value)
      },
      statistics: {
        totalReadings: readings.length,
        recentReadings: recentReadings.length,
        average: readings.length > 0 ? 
          readings.reduce((sum, r) => sum + r.value, 0) / readings.length : 0,
        min: readings.length > 0 ? Math.min(...readings.map(r => r.value)) : 0,
        max: readings.length > 0 ? Math.max(...readings.map(r => r.value)) : 0
      },
      thresholds: {
        min: sensor.minThreshold,
        max: sensor.maxThreshold
      }
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllSensors,
  getSensorById,
  createSensor,
  updateSensor,
  deleteSensor,
  addReading,
  getReadings,
  getSensorStats
};
