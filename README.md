# Healthy Habitat Monitoring System

A comprehensive web application for monitoring and managing environmental habitats with real-time data collection, analysis, and alerting capabilities.

## Features

### 🏞️ Habitat Management
- Create and manage multiple habitat locations
- Track habitat health scores across multiple metrics
- Monitor biodiversity, air quality, water quality, soil health, and vegetation cover
- Geospatial location tracking with coordinates
- Habitat status monitoring (Healthy, At Risk, Critical, Recovering)

### 📊 Sensor Integration
- Deploy various sensor types (Temperature, Humidity, Air Quality, Water Quality, Soil pH, Light, Sound, Motion, Pressure)
- Real-time data collection and storage
- Configurable thresholds for each sensor
- Historical data analysis and trending
- Sensor calibration tracking

### 🚨 Alert System
- Automated threshold breach detection
- Multi-level alert severity (Low, Medium, High, Critical)
- Real-time alert notifications
- Alert acknowledgment and resolution workflow
- Manual alert creation for maintenance and system issues

### 📈 Analytics Dashboard
- Comprehensive data visualization with charts and graphs
- Habitat health score tracking
- Alert trend analysis
- Sensor data distribution
- Time-based filtering and analysis
- Export capabilities for reporting

### 🔄 Real-time Updates
- WebSocket integration for live data streaming
- Real-time sensor reading updates
- Live alert notifications
- Instant habitat status changes

## Technology Stack

### Frontend
- **React.js** - Modern UI framework
- **Material-UI (MUI)** - Component library for consistent design
- **Recharts** - Data visualization and charting
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client for API communication
- **React Router** - Client-side routing

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **Socket.io** - Real-time bidirectional communication
- **CORS** - Cross-origin resource sharing

### Database Schema
- **Habitats** - Habitat information and health metrics
- **Sensors** - Sensor configurations and readings
- **Alerts** - Alert management and tracking

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
# Copy the config file
cp config.env.example config.env

# Edit config.env with your settings
PORT=5000
MONGODB_URI=mongodb://localhost:27017/healthy-habitat
NODE_ENV=development
```

4. Start MongoDB service:
```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Ubuntu/Debian
sudo systemctl start mongod

# On Windows
net start MongoDB
```

5. Start the backend server:
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:3000`

## API Endpoints

### Habitats
- `GET /api/habitats` - Get all habitats
- `GET /api/habitats/:id` - Get habitat by ID
- `POST /api/habitats` - Create new habitat
- `PUT /api/habitats/:id` - Update habitat
- `DELETE /api/habitats/:id` - Delete habitat
- `GET /api/habitats/:id/stats` - Get habitat statistics
- `GET /api/habitats/radius` - Get habitats within radius

### Sensors
- `GET /api/sensors` - Get all sensors
- `GET /api/sensors/:id` - Get sensor by ID
- `POST /api/sensors` - Create new sensor
- `PUT /api/sensors/:id` - Update sensor
- `DELETE /api/sensors/:id` - Delete sensor
- `POST /api/sensors/:id/reading` - Add sensor reading
- `GET /api/sensors/:id/readings` - Get sensor readings
- `GET /api/sensors/:id/stats` - Get sensor statistics

### Alerts
- `GET /api/alerts` - Get all alerts
- `GET /api/alerts/:id` - Get alert by ID
- `POST /api/alerts` - Create new alert
- `PUT /api/alerts/:id` - Update alert
- `POST /api/alerts/:id/acknowledge` - Acknowledge alert
- `POST /api/alerts/:id/resolve` - Resolve alert
- `POST /api/alerts/:id/dismiss` - Dismiss alert
- `GET /api/alerts/habitat/:habitatId` - Get alerts for habitat
- `GET /api/alerts/habitat/:habitatId/stats` - Get alert statistics
- `GET /api/alerts/recent` - Get recent alerts

## Usage

### Creating a Habitat
1. Navigate to the Habitats page
2. Click "Add Habitat" button
3. Fill in habitat details:
   - Name and description
   - Habitat type (Forest, Wetland, Grassland, etc.)
   - Location coordinates and address
   - Area in square meters
   - Health metrics (0-100 scale)
4. Save the habitat

### Adding Sensors
1. Go to the Sensors page
2. Click "Add Sensor" button
3. Configure sensor:
   - Name and type
   - Unit of measurement
   - Associated habitat
   - Min/max thresholds
4. Save the sensor

### Monitoring Data
1. View the Dashboard for overview
2. Check individual habitat health scores
3. Monitor sensor readings in real-time
4. Review alerts and take appropriate action

### Analytics
1. Visit the Analytics page
2. Select time range and habitat filters
3. View comprehensive charts and trends
4. Export data for reporting

## Real-time Features

The application includes real-time capabilities powered by WebSocket connections:

- **Live Sensor Readings**: Sensor data updates in real-time
- **Instant Alerts**: New alerts appear immediately
- **Habitat Updates**: Health score changes are reflected instantly
- **Status Changes**: Habitat status updates in real-time

## Database Models

### Habitat Model
```javascript
{
  name: String,
  location: { type: 'Point', coordinates: [Number] },
  habitatType: String,
  area: Number,
  status: String,
  biodiversityScore: Number,
  airQuality: Number,
  waterQuality: Number,
  soilHealth: Number,
  vegetationCover: Number,
  sensors: [ObjectId],
  alerts: [ObjectId]
}
```

### Sensor Model
```javascript
{
  name: String,
  type: String,
  unit: String,
  habitat: ObjectId,
  isActive: Boolean,
  minThreshold: Number,
  maxThreshold: Number,
  readings: [{
    value: Number,
    timestamp: Date,
    quality: String
  }]
}
```

### Alert Model
```javascript
{
  title: String,
  description: String,
  type: String,
  severity: String,
  habitat: ObjectId,
  sensor: ObjectId,
  status: String,
  triggeredBy: String,
  thresholdValue: Number,
  actualValue: Number
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.

## Future Enhancements

- Mobile application for field monitoring
- Machine learning for predictive analytics
- Integration with external weather APIs
- Advanced reporting and export features
- Multi-user authentication and role management
- IoT device integration
- Automated habitat assessment recommendations
