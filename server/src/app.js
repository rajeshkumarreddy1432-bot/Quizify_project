import cors from 'cors';
import express from 'express';
import { connectDB } from './config/db.js';
import attemptRoutes from './routes/attemptRoutes.js';
import authRoutes from './routes/authRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import quizRoutes from './routes/quizRoutes.js';

function getAllowedOrigins() {
  const raw = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

// Ensures MongoDB is connected before database-dependent routes execute (for serverless cold starts).
function ensureDbForRoute({ requireAuthHeader = false, skipAuthCheckForPaths = [] } = {}) {
  return async (req, _res, next) => {
    const needsAuthHeader = requireAuthHeader && !skipAuthCheckForPaths.includes(req.path);
    if (needsAuthHeader && !req.headers.authorization?.startsWith('Bearer ')) {
      return next();
    }
    try {
      await connectDB();
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export function createApp() {
  const app = express();

  const allowedOrigins = getAllowedOrigins();
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.json({ status: 'ok', app: 'QUIZIFY API', health: '/api/health' });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'QUIZIFY API' });
  });

  app.use(
    '/api/auth',
    ensureDbForRoute({ requireAuthHeader: true, skipAuthCheckForPaths: ['/register', '/login'] }),
    authRoutes
  );
  app.use('/api/quizzes', ensureDbForRoute({ requireAuthHeader: true }), quizRoutes);
  app.use('/api/attempts', ensureDbForRoute({ requireAuthHeader: true }), attemptRoutes);
  app.use('/api/leaderboard', ensureDbForRoute({ requireAuthHeader: true }), leaderboardRoutes);

  // 404 handler for unknown API endpoints
  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'API endpoint not found.' });
  });

  // Centralized error handler (formats Mongoose validation & unexpected errors cleanly)
  app.use((err, _req, res, _next) => {
    if (err.name === 'ValidationError') {
      const firstMsg = Object.values(err.errors)[0]?.message || 'Validation failed.';
      return res.status(400).json({ message: firstMsg });
    }
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A duplicate record already exists.' });
    }
    console.error('Server Error:', err);
    return res.status(err.status || 500).json({
      message: err.message || 'Internal server error.',
    });
  });

  return app;
}
