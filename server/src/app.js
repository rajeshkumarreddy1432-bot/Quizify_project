import cors from 'cors';
import express from 'express';
import attemptRoutes from './routes/attemptRoutes.js';
import authRoutes from './routes/authRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import quizRoutes from './routes/quizRoutes.js';

export function createApp() {
  const app = express();

  const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  app.use(cors({ origin: allowedOrigin }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'QUIZIFY API' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/quizzes', quizRoutes);
  app.use('/api/attempts', attemptRoutes);
  app.use('/api/leaderboard', leaderboardRoutes);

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
