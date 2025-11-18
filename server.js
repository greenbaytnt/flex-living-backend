const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const reviewsRouter = require('./routes/reviews');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Initialize database connection
const { connectDB } = require('./db');

// Connect to database (MongoDB for production, handles connection internally)
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  connectDB().catch(err => console.error('Database connection failed:', err));
}

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// CORS - Configure for separate frontend deployment
const allowedOrigins = [
  'http://localhost:5173',                    // Local development
  'http://localhost:5174',                    // Alternative local port
  'http://localhost:3000',                    // Alternative local port
  process.env.FRONTEND_URL,                   // Production frontend URL (set in Vercel)
  /\.vercel\.app$/,                           // Allow all Vercel preview deployments
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    // Check if origin is in allowedOrigins array or matches regex
    const isAllowed = allowedOrigins.some(allowedOrigin => {
      if (typeof allowedOrigin === 'string') {
        return origin === allowedOrigin;
      }
      if (allowedOrigin instanceof RegExp) {
        return allowedOrigin.test(origin);
      }
      return false;
    });
    
    if (isAllowed) {
      callback(null, true);
    } else {
      console.warn('CORS blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Logging
app.use(morgan(config.nodeEnv === 'development' ? 'dev' : 'combined'));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Flex Living Reviews API',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api/reviews', reviewsRouter);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server (only for local development)
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(config.port, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║   Flex Living Reviews API                             ║
║   Version: 2.0.0                                      ║
║   Environment: ${config.nodeEnv.padEnd(38)}║
║   Port: ${config.port.toString().padEnd(45)}║
║   Server: http://localhost:${config.port}${' '.repeat(25)}║
╚═══════════════════════════════════════════════════════╝
    `);
  });
}

// Export for Vercel serverless
module.exports = app;
