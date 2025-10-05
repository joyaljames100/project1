const Alert = require('../models/Alert');
const Habitat = require('../models/Habitat');
const Sensor = require('../models/Sensor');

// Get all alerts
const getAllAlerts = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type, severity, habitat } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (type) query.type = type;
    if (severity) query.severity = severity;
    if (habitat) query.habitat = habitat;
    
    const alerts = await Alert.find(query)
      .populate('habitat', 'name location status')
      .populate('sensor', 'name type unit')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Alert.countDocuments(query);
    
    res.json({
      alerts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get alert by ID
const getAlertById = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id)
      .populate('habitat')
      .populate('sensor');
    
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new alert
const createAlert = async (req, res) => {
  try {
    const alert = new Alert(req.body);
    await alert.save();
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${alert.habitat}`).emit('alert-created', alert);
    
    res.status(201).json(alert);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update alert
const updateAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${alert.habitat}`).emit('alert-updated', alert);
    
    res.json(alert);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Acknowledge alert
const acknowledgeAlert = async (req, res) => {
  try {
    const { acknowledgedBy } = req.body;
    const alert = await Alert.findById(req.params.id);
    
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    await alert.acknowledge(acknowledgedBy);
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${alert.habitat}`).emit('alert-acknowledged', alert);
    
    res.json(alert);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Resolve alert
const resolveAlert = async (req, res) => {
  try {
    const { resolutionNotes } = req.body;
    const alert = await Alert.findById(req.params.id);
    
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    await alert.resolve(resolutionNotes);
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${alert.habitat}`).emit('alert-resolved', alert);
    
    res.json(alert);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Dismiss alert
const dismissAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }
    
    await alert.dismiss();
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(`habitat-${alert.habitat}`).emit('alert-dismissed', alert);
    
    res.json(alert);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get alerts for habitat
const getHabitatsAlerts = async (req, res) => {
  try {
    const habitatId = req.params.habitatId;
    const { status, type, severity } = req.query;
    const query = { habitat: habitatId };
    
    if (status) query.status = status;
    if (type) query.type = type;
    if (severity) query.severity = severity;
    
    const alerts = await Alert.find(query)
      .populate('sensor', 'name type unit')
      .sort({ createdAt: -1 });
    
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get alert statistics
const getAlertStats = async (req, res) => {
  try {
    const habitatId = req.params.habitatId;
    
    const [total, active, critical, byType, bySeverity] = await Promise.all([
      Alert.countDocuments({ habitat: habitatId }),
      Alert.countDocuments({ habitat: habitatId, status: 'Active' }),
      Alert.countDocuments({ habitat: habitatId, severity: 'Critical' }),
      Alert.aggregate([
        { $match: { habitat: habitatId } },
        { $group: { _id: '$type', count: { $sum: 1 } } }
      ]),
      Alert.aggregate([
        { $match: { habitat: habitatId } },
        { $group: { _id: '$severity', count: { $sum: 1 } } }
      ])
    ]);
    
    const stats = {
      total,
      active,
      critical,
      byType: byType.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      bySeverity: bySeverity.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {})
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get recent alerts
const getRecentAlerts = async (req, res) => {
  try {
    const { hours = 24, limit = 50 } = req.query;
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    const alerts = await Alert.find({
      createdAt: { $gte: cutoff }
    })
      .populate('habitat', 'name location')
      .populate('sensor', 'name type')
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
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
};
