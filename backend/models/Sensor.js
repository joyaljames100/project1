const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['Temperature', 'Humidity', 'Air Quality', 'Water Quality', 'Soil pH', 'Light', 'Sound', 'Motion', 'Pressure'],
    required: true
  },
  unit: {
    type: String,
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  habitat: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Habitat',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastReading: {
    value: Number,
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  minThreshold: {
    type: Number,
    required: true
  },
  maxThreshold: {
    type: Number,
    required: true
  },
  calibrationDate: {
    type: Date,
    default: Date.now
  },
  nextCalibration: {
    type: Date,
    default: () => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 days from now
  },
  readings: [{
    value: {
      type: Number,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    quality: {
      type: String,
      enum: ['Good', 'Fair', 'Poor'],
      default: 'Good'
    }
  }]
}, {
  timestamps: true
});

// Index for efficient querying
sensorSchema.index({ habitat: 1, type: 1 });
sensorSchema.index({ 'readings.timestamp': -1 });

// Method to add a new reading
sensorSchema.methods.addReading = function(value, quality = 'Good') {
  this.readings.push({
    value: value,
    quality: quality,
    timestamp: new Date()
  });
  
  // Keep only last 1000 readings to prevent memory issues
  if (this.readings.length > 1000) {
    this.readings = this.readings.slice(-1000);
  }
  
  this.lastReading = {
    value: value,
    timestamp: new Date()
  };
  
  return this.save();
};

// Method to check if reading is within thresholds
sensorSchema.methods.isWithinThresholds = function(value) {
  return value >= this.minThreshold && value <= this.maxThreshold;
};

// Method to get recent readings
sensorSchema.methods.getRecentReadings = function(hours = 24) {
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
  return this.readings.filter(reading => reading.timestamp >= cutoff);
};

module.exports = mongoose.model('Sensor', sensorSchema);
