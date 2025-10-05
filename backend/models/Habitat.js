const mongoose = require('mongoose');

const habitatSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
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
    },
    address: {
      type: String,
      required: true
    }
  },
  description: {
    type: String,
    maxlength: 500
  },
  habitatType: {
    type: String,
    enum: ['Forest', 'Wetland', 'Grassland', 'Desert', 'Marine', 'Urban', 'Agricultural'],
    required: true
  },
  area: {
    type: Number, // in square meters
    required: true
  },
  status: {
    type: String,
    enum: ['Healthy', 'At Risk', 'Critical', 'Recovering'],
    default: 'Healthy'
  },
  biodiversityScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  airQuality: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  waterQuality: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  soilHealth: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  vegetationCover: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  lastAssessment: {
    type: Date,
    default: Date.now
  },
  nextAssessment: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
  },
  sensors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sensor'
  }],
  alerts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Alert'
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create geospatial index
habitatSchema.index({ location: '2dsphere' });

// Virtual for overall health score
habitatSchema.virtual('overallHealthScore').get(function() {
  return Math.round(
    (this.biodiversityScore + this.airQuality + this.waterQuality + 
     this.soilHealth + this.vegetationCover) / 5
  );
});

// Method to update habitat status based on scores
habitatSchema.methods.updateStatus = function() {
  const score = this.overallHealthScore;
  if (score >= 80) {
    this.status = 'Healthy';
  } else if (score >= 60) {
    this.status = 'At Risk';
  } else if (score >= 40) {
    this.status = 'Critical';
  } else {
    this.status = 'Critical';
  }
  return this.save();
};

module.exports = mongoose.model('Habitat', habitatSchema);
