
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./modules/auth/routes/authRoutes');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const merchantRoutes = require('./modules/merchant/routes/merchantRoutes');
const customerRoutes = require('./modules/customer/routes/customerRoutes');
const lenderRoutes = require('./modules/lender/routes/lenderRoutes');
const dashboardRoutes = require('./modules/dashboard/routes/dashboardRoutes');
const reportsRoutes = require('./modules/reportsAndSettlement/routes/reportsRoutes');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
// Load environment variables
dotenv.config();

// Import database connection
const connectDB = require('./config/db');

// Initialize Express
const app = express();

// Basic middleware
app.use(helmet());

app.use(express.json());

// CORS configuration
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(cookieParser());

// Health check route
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'CleverPe Backend is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});
app.use('/api/auth', authRoutes);
app.use('/api/merchants', merchantRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/lenders', lenderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));
// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Start Express server
        app.listen(PORT, () => {
            console.log(`CleverPe Backend running on port ${PORT}`);
            console.log(`Health check: http://localhost:${PORT}/health`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

// Start application
startServer();

module.exports = app;
