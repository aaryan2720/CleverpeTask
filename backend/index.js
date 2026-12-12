const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');

// Load environment variables
dotenv.config();

// Import database connection and Swagger spec
const connectDB = require('./config/db');
const swaggerSpec = require('./config/swagger');

// Import routes
const authRoutes = require('./modules/auth/routes/authRoutes');
const merchantRoutes = require('./modules/merchant/routes/merchantRoutes');
const customerRoutes = require('./modules/customer/routes/customerRoutes');
const lenderRoutes = require('./modules/lender/routes/lenderRoutes');
const dashboardRoutes = require('./modules/dashboard/routes/dashboardRoutes');
const reportsRoutes = require('./modules/reportsAndSettlement/routes/reportsRoutes');
const orderRoutes = require('./modules/orders/routes/orderRoutes');

// Initialize Express
const app = express();
app.set('trust proxy', 1);

// Basic middleware
app.use(helmet());
app.use(express.json());

// CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (allowedOrigins.includes(normalized)) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
}));
app.use(cookieParser());

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

// Health check route
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'teamB Backend is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/merchants', merchantRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/lenders', lenderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/orders', orderRoutes);

// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`teamB Backend running on port ${PORT}`);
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
