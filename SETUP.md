# Healthy Habitat Monitoring System - Setup Guide

This guide will help you set up and run the Healthy Habitat Monitoring System on your local machine.

## Prerequisites

Before starting, ensure you have the following installed:

### Required Software
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** (for cloning the repository)

### Verify Installation
```bash
# Check Node.js version
node --version

# Check npm version
npm --version

# Check MongoDB version
mongod --version
```

## Quick Start

### 1. Clone and Setup
```bash
# Navigate to your desired directory
cd /path/to/your/projects

# The project is already created at:
cd /Users/joyaljames/Documents/healthy-habitat
```

### 2. Install Dependencies
```bash
# Install all dependencies (backend + frontend)
npm run install-all

# Or install manually:
# Backend
cd backend && npm install && cd ..

# Frontend  
cd frontend && npm install && cd ..
```

### 3. Start MongoDB
```bash
# macOS (with Homebrew)
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows
net start MongoDB

# Or start manually
mongod
```

### 4. Seed Sample Data (Optional)
```bash
cd backend
npm run seed
cd ..
```

### 5. Start the Application
```bash
# Start both frontend and backend
npm start

# Or start manually:
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm start
```

## Access the Application

Once started, you can access:

- **Frontend Application**: http://localhost:3000
- **Backend API**: http://localhost:5001
- **API Health Check**: http://localhost:5001/api/health

## Project Structure

```
healthy-habitat/
├── backend/                 # Node.js/Express API
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── controllers/       # Route controllers
│   ├── server.js         # Main server file
│   ├── seedData.js       # Sample data seeder
│   └── package.json       # Backend dependencies
├── frontend/              # React.js application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── contexts/      # React contexts
│   │   ├── services/      # API services
│   │   └── App.js         # Main app component
│   └── package.json       # Frontend dependencies
├── start.sh              # Startup script
├── package.json          # Root package.json
└── README.md             # Project documentation
```

## Configuration

### Backend Configuration
Edit `backend/config.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/healthy-habitat
NODE_ENV=development
```

### Frontend Configuration
The frontend is configured to connect to the backend at `http://localhost:5000`. No additional configuration needed.

## Features Overview

### 🏞️ Habitat Management
- Create and manage multiple habitat locations
- Track health scores across multiple metrics
- Geospatial location tracking
- Status monitoring (Healthy, At Risk, Critical, Recovering)

### 📊 Sensor Integration
- Deploy various sensor types
- Real-time data collection
- Configurable thresholds
- Historical data analysis

### 🚨 Alert System
- Automated threshold breach detection
- Multi-level alert severity
- Real-time notifications
- Alert workflow management

### 📈 Analytics Dashboard
- Comprehensive data visualization
- Habitat health tracking
- Alert trend analysis
- Time-based filtering

## API Endpoints

### Habitats
- `GET /api/habitats` - List all habitats
- `POST /api/habitats` - Create new habitat
- `GET /api/habitats/:id` - Get habitat details
- `PUT /api/habitats/:id` - Update habitat
- `DELETE /api/habitats/:id` - Delete habitat

### Sensors
- `GET /api/sensors` - List all sensors
- `POST /api/sensors` - Create new sensor
- `POST /api/sensors/:id/reading` - Add sensor reading
- `GET /api/sensors/:id/readings` - Get sensor readings

### Alerts
- `GET /api/alerts` - List all alerts
- `POST /api/alerts` - Create new alert
- `POST /api/alerts/:id/acknowledge` - Acknowledge alert
- `POST /api/alerts/:id/resolve` - Resolve alert

## Troubleshooting

### Common Issues

#### MongoDB Connection Error
```bash
# Check if MongoDB is running
brew services list | grep mongodb

# Start MongoDB
brew services start mongodb-community

# Check MongoDB logs
tail -f /usr/local/var/log/mongodb/mongo.log
```

#### Port Already in Use
```bash
# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9

# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9
```

#### Node Modules Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Database Connection Issues
```bash
# Check MongoDB status
brew services list | grep mongodb

# Restart MongoDB
brew services restart mongodb-community

# Check if MongoDB is listening
netstat -an | grep 27017
```

### Development Tips

1. **Hot Reload**: Both frontend and backend support hot reload during development
2. **Database Reset**: Run `npm run seed` to reset with sample data
3. **Logs**: Check console output for detailed error messages
4. **Network**: Ensure no firewall is blocking ports 3000 and 5000

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in environment variables
2. Build the frontend: `npm run build`
3. Use a process manager like PM2 for the backend
4. Configure MongoDB with authentication
5. Set up reverse proxy (nginx) for serving the application
6. Configure SSL certificates for HTTPS

## Support

If you encounter issues:

1. Check the console output for error messages
2. Verify all prerequisites are installed correctly
3. Ensure MongoDB is running and accessible
4. Check that ports 3000 and 5000 are available
5. Review the README.md for additional information

## Next Steps

After successful setup:

1. Explore the dashboard to see sample data
2. Create your first habitat
3. Add sensors to monitor the habitat
4. Set up alerts for threshold breaches
5. Use the analytics page to analyze trends
6. Customize the application for your specific needs

Happy monitoring! 🌱
