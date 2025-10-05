const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['Critical', 'Warning', 'Info', 'Maintenance'],
    required: true
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true
  },
  habitat: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Habitat',
    required: true
  },
  sensor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sensor',
    required: false
  },
  status: {
    type: String,
    enum: ['Active', 'Acknowledged', 'Resolved', 'Dismissed'],
    default: 'Active'
  },
  triggeredBy: {
    type: String,
    enum: ['Threshold Breach', 'System Anomaly', 'Maintenance Due', 'Manual'],
    required: true
  },
  thresholdValue: {
    type: Number,
    required: false
  },
  actualValue: {
    type: Number,
    required: false
  },
  acknowledgedBy: {
    type: String,
    required: false
  },
  acknowledgedAt: {
    type: Date,
    required: false
  },
  resolvedAt: {
    type: Date,
    required: false
  },
  resolutionNotes: {
    type: String,
    required: false
  },
  isRead: {
    type: Boolean,
    default: false
  },
  autoResolve: {
    type: Boolean,
    default: false
  },
  autoResolveAfter: {
    type: Number, // hours
    default: 24
  }
}, {
  timestamps: true
});

// Index for efficient querying
alertSchema.index({ habitat: 1, status: 1 });
alertSchema.index({ type: 1, severity: 1 });
alertSchema.index({ createdAt: -1 });

// Method to acknowledge alert
alertSchema.methods.acknowledge = function(acknowledgedBy) {
  this.status = 'Acknowledged';
  this.acknowledgedBy = acknowledgedBy;
  this.acknowledgedAt = new Date();
  return this.save();
};

// Method to resolve alert
alertSchema.methods.resolve = function(resolutionNotes) {
  this.status = 'Resolved';
  this.resolvedAt = new Date();
  this.resolutionNotes = resolutionNotes;
  return this.save();
};

// Method to dismiss alert
alertSchema.methods.dismiss = function() {
  this.status = 'Dismissed';
  return this.save();
};

// Static method to create threshold breach alert
alertSchema.statics.createThresholdAlert = function(sensor, value, threshold, type) {
  const alert = new this({
    title: `${sensor.type} Threshold Breach`,
    description: `${sensor.name} reading (${value}${sensor.unit}) has exceeded ${type} threshold (${threshold}${sensor.unit})`,
    type: 'Critical',
    severity: 'High',
    habitat: sensor.habitat,
    sensor: sensor._id,
    triggeredBy: 'Threshold Breach',
    thresholdValue: threshold,
    actualValue: value
  });
  return alert.save();
};

// Static method to get active alerts count
alertSchema.statics.getActiveCount = function(habitatId) {
  return this.countDocuments({ 
    habitat: habitatId, 
    status: 'Active' 
  });
};

module.exports = mongoose.model('Alert', alertSchema);
