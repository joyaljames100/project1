const mongoose = require('mongoose');
const Habitat = require('./models/Habitat');
const Sensor = require('./models/Sensor');
const Alert = require('./models/Alert');
require('dotenv').config({ path: './config.env' });

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthy-habitat', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB for seeding'))
.catch(err => console.error('MongoDB connection error:', err));

// Sample habitats data
const sampleHabitats = [
  {
    name: "Central Park Forest",
    description: "A diverse urban forest ecosystem in the heart of the city",
    habitatType: "Forest",
    area: 50000,
    location: {
      type: "Point",
      coordinates: [-73.9654, 40.7829],
      address: "Central Park, New York, NY"
    },
    biodiversityScore: 85,
    airQuality: 78,
    waterQuality: 82,
    soilHealth: 88,
    vegetationCover: 92
  },
  {
    name: "Marshland Wetlands",
    description: "Critical wetland habitat supporting diverse aquatic life",
    habitatType: "Wetland",
    area: 25000,
    location: {
      type: "Point",
      coordinates: [-73.9857, 40.7484],
      address: "Hudson River Park, New York, NY"
    },
    biodiversityScore: 92,
    airQuality: 85,
    waterQuality: 95,
    soilHealth: 78,
    vegetationCover: 88
  },
  {
    name: "Prairie Grasslands",
    description: "Native grassland ecosystem with seasonal variations",
    habitatType: "Grassland",
    area: 75000,
    location: {
      type: "Point",
      coordinates: [-73.9776, 40.7831],
      address: "Riverside Park, New York, NY"
    },
    biodiversityScore: 76,
    airQuality: 82,
    waterQuality: 79,
    soilHealth: 85,
    vegetationCover: 71
  },
  {
    name: "Urban Green Space",
    description: "Managed urban environment with mixed vegetation",
    habitatType: "Urban",
    area: 15000,
    location: {
      type: "Point",
      coordinates: [-73.9851, 40.7589],
      address: "Bryant Park, New York, NY"
    },
    biodiversityScore: 65,
    airQuality: 68,
    waterQuality: 72,
    soilHealth: 58,
    vegetationCover: 45
  }
];

// Sample sensors data
const sampleSensors = [
  {
    name: "Temperature Sensor 1",
    type: "Temperature",
    unit: "°C",
    minThreshold: -10,
    maxThreshold: 40,
    location: {
      type: "Point",
      coordinates: [-73.9654, 40.7829]
    }
  },
  {
    name: "Humidity Monitor",
    type: "Humidity",
    unit: "%",
    minThreshold: 20,
    maxThreshold: 90,
    location: {
      type: "Point",
      coordinates: [-73.9654, 40.7829]
    }
  },
  {
    name: "Air Quality Index",
    type: "Air Quality",
    unit: "AQI",
    minThreshold: 0,
    maxThreshold: 200,
    location: {
      type: "Point",
      coordinates: [-73.9857, 40.7484]
    }
  },
  {
    name: "Water pH Monitor",
    type: "Water Quality",
    unit: "pH",
    minThreshold: 6.5,
    maxThreshold: 8.5,
    location: {
      type: "Point",
      coordinates: [-73.9857, 40.7484]
    }
  },
  {
    name: "Soil Moisture Sensor",
    type: "Soil pH",
    unit: "pH",
    minThreshold: 6.0,
    maxThreshold: 7.5,
    location: {
      type: "Point",
      coordinates: [-73.9776, 40.7831]
    }
  },
  {
    name: "Light Intensity Meter",
    type: "Light",
    unit: "lux",
    minThreshold: 100,
    maxThreshold: 10000,
    location: {
      type: "Point",
      coordinates: [-73.9851, 40.7589]
    }
  }
];

// Sample alerts data
const sampleAlerts = [
  {
    title: "High Temperature Alert",
    description: "Temperature reading exceeds maximum threshold",
    type: "Critical",
    severity: "High",
    triggeredBy: "Threshold Breach",
    thresholdValue: 35,
    actualValue: 38.5
  },
  {
    title: "Low Air Quality Warning",
    description: "Air quality index indicates poor air conditions",
    type: "Warning",
    severity: "Medium",
    triggeredBy: "Threshold Breach",
    thresholdValue: 150,
    actualValue: 165
  },
  {
    title: "Sensor Maintenance Due",
    description: "Temperature sensor requires calibration",
    type: "Maintenance",
    severity: "Low",
    triggeredBy: "Maintenance Due"
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await Habitat.deleteMany({});
    await Sensor.deleteMany({});
    await Alert.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create habitats
    const createdHabitats = await Habitat.insertMany(sampleHabitats);
    console.log(`✅ Created ${createdHabitats.length} habitats`);

    // Create sensors and associate with habitats
    const createdSensors = [];
    for (let i = 0; i < sampleSensors.length; i++) {
      const sensorData = {
        ...sampleSensors[i],
        habitat: createdHabitats[i % createdHabitats.length]._id
      };
      const sensor = new Sensor(sensorData);
      
      // Add some sample readings
      const now = new Date();
      for (let j = 0; j < 20; j++) {
        const readingTime = new Date(now.getTime() - (j * 2 * 60 * 60 * 1000)); // Every 2 hours
        const baseValue = sensorData.type === 'Temperature' ? 20 : 
                         sensorData.type === 'Humidity' ? 60 :
                         sensorData.type === 'Air Quality' ? 50 :
                         sensorData.type === 'Water Quality' ? 7.0 :
                         sensorData.type === 'Soil pH' ? 6.8 : 1000;
        
        const variation = (Math.random() - 0.5) * 10;
        const value = Math.max(0, baseValue + variation);
        
        sensor.readings.push({
          value: Math.round(value * 10) / 10,
          timestamp: readingTime,
          quality: Math.random() > 0.1 ? 'Good' : 'Fair'
        });
      }
      
      await sensor.save();
      createdSensors.push(sensor);
    }
    console.log(`✅ Created ${createdSensors.length} sensors with sample readings`);

    // Create alerts and associate with habitats and sensors
    for (let i = 0; i < sampleAlerts.length; i++) {
      const alertData = {
        ...sampleAlerts[i],
        habitat: createdHabitats[i % createdHabitats.length]._id,
        sensor: createdSensors[i % createdSensors.length]._id
      };
      await Alert.create(alertData);
    }
    console.log(`✅ Created ${sampleAlerts.length} alerts`);

    // Update habitats with sensors
    for (let i = 0; i < createdHabitats.length; i++) {
      const habitatSensors = createdSensors.filter(s => s.habitat.toString() === createdHabitats[i]._id.toString());
      createdHabitats[i].sensors = habitatSensors.map(s => s._id);
      await createdHabitats[i].save();
    }

    // Update habitat statuses based on health scores
    for (const habitat of createdHabitats) {
      await habitat.updateStatus();
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Sample Data Summary:');
    console.log(`- ${createdHabitats.length} habitats created`);
    console.log(`- ${createdSensors.length} sensors created with historical readings`);
    console.log(`- ${sampleAlerts.length} alerts created`);
    console.log('\n🚀 You can now start the application with: npm start');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the seeding function
seedDatabase();
