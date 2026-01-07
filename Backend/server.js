const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const { sequelize } = require("./models"); // Sequelize instance
const API_ENDPOINTS = require("./config/apiconfig");
const path = require("path");
const passport = require("passport");
require("./config/passport");

dotenv.config();

const checkout = require("./controllers/checkout");

const createApp = () => {
  const app = express();

  // Health check
  app.get('/health', (req, res) => res.status(200).send('OK'));

  // Stripe webhook route BEFORE any body parsers or middleware
  app.post('/api/checkout/webhook', express.raw({ type: 'application/json' }), checkout.stripeWebhook);
  app.post('/webhook', express.raw({ type: 'application/json' }), checkout.stripeWebhook);

  // Middleware
  app.use(express.json());
  app.use(cookieParser());

  // Dynamic CORS to handle local dev port shifts (5173 -> 5174)
  const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:5173',
    'http://localhost:5174'
  ].filter(Boolean);

  const corsOptions = {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: 'GET,POST,PUT,DELETE,PATCH',
    credentials: true,
  };

  app.use(cors(corsOptions));

  // DB Connection Status Middleware
  app.use(async (req, res, next) => {
    // Skip DB check for health route
    if (req.path === '/health') return next();

    try {
      await sequelize.authenticate();
      next();
    } catch (error) {
      res.status(503).json({
        message: "Database is temporarily unavailable.",
        error: "DB_OFFLINE",
        tip: "Check RDS Security Groups or set DB_SSL=false if local."
      });
    }
  });

  // Configure express-session
  app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  app.use(passport.initialize());
  app.use(passport.session());

  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  // Routes
  app.use("/api/users", require("./routes/userroutes"));
  app.use(API_ENDPOINTS.items.base, require("./routes/itemmanageroutes"));
  app.use("/api", require("./routes/dashboardroutes"));
  app.use("/api", require("./routes/ManageUserRoutes"));
  app.use("/auth", require("./routes/authroutes"));
  app.use("/api", require("./routes/reservations"));
  app.use("/api", require("./routes/reservationRoutes"));
  app.use("/api", require("./routes/contacmessagesroutes"));
  app.use("/api", require("./routes/reviewroutes"));
  app.use(API_ENDPOINTS.base || "/api", require("./CHATBOT/chatbotroutes"));

  return app;
};

const startServer = async () => {
  const PORT = process.env.PORT || 5000;
  const app = createApp();

  // 1. First, try to start the Express server
  const server = app.listen(PORT, () => {
    console.log(`\n🚀 Server is live on port ${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/health\n`);
  });

  // Handle Server Errors (like EADDRINUSE)
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`\n❌ Error: Port ${PORT} is already in use.`);
      console.error(`💡 Tip: Run 'fuser -k ${PORT}/tcp' to free up the port, then restart.\n`);
    } else {
      console.error('\n❌ Server Error:', error.message);
    }
    process.exit(1);
  });

  // 2. Then, attempt to connect to the Database
  const connectWithRetry = async () => {
    console.log('🔄 Attempting to connect to PostgreSQL...');
    try {
      await sequelize.authenticate();
      console.log('✅ Connection to PostgreSQL established successfully.');

      // Sync models
      const isProduction = process.env.NODE_ENV === 'production';
      const forceAlter = process.env.FORCE_DB_ALTER === 'true';

      await sequelize.sync({
        alter: !isProduction || forceAlter
      });
      console.log(`✅ Database synchronized (Alter Mode: ${!isProduction || forceAlter}).`);
      return true;
    } catch (error) {
      console.error('\n⚠️  DATABASE CONNECTION FAILED!');
      console.error('-------------------------------------------');
      console.error('Error Code:', error.parent?.code || error.name);
      console.error('Message:', error.message);

      if (error.parent?.code === '28000' || error.message.includes('pg_hba.conf')) {
        console.error('\n💡 Troubleshooting Tip: Permission/SSL error.');
        console.error('Check RDS Security Groups or set DB_SSL=false if local.');
      } else if (error.message.includes('ETIMEDOUT')) {
        console.error('\n💡 Troubleshooting Tip: Timeout error.');
        console.error('Check your internet or DB host address.');
      }
      console.error('-------------------------------------------\n');
      console.log('ℹ️  Server is running, but DB is offline. Retrying in 30s...');
      return false;
    }
  };

  // Initial attempt
  const connected = await connectWithRetry();

  // If failed, retry every 30 seconds in the background
  if (!connected) {
    const retryInterval = setInterval(async () => {
      const success = await connectWithRetry();
      if (success) {
        clearInterval(retryInterval);
        console.log('🚀 DB Reconnected! All systems go.');
      }
    }, 30000);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer };
