import { Router } from 'express';
import mongoose from 'mongoose';
import { verifyToken } from '../middleware/auth.js';
import Attempt from '../models/Attempt.js';
import Quiz from '../models/Quiz.js';
import { gradeQuizAttempt } from './quizRoutes.js';

const router = Router();

// GET /api/attempts/my — Get logged-in student's quiz history and summary stats
router.get('/my', verifyToken, async (req, res, next) => {
  try {
    const attempts = await Attempt.find({ user: req.user._id }).sort({ completedAt: -1 });

    const totalAttempts = attempts.length;
    const totalPoints = attempts.reduce((sum, a) => sum + a.score, 0);
    const averagePercentage = totalAttempts
      ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts)
      : 0;
    const bestPercentage = totalAttempts
      ? Math.max(...attempts.map((a) => a.percentage))
      : 0;

    return res.json({
      attempts,
      stats: {
        totalAttempts,
        totalPoints,
        averagePercentage,
        bestPercentage,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/attempts/:id — Get detailed review for a specific past attempt
router.get('/:id', verifyToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Attempt not found.' });
    }

    const attempt = await Attempt.findById(req.params.id);
    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found.' });
    }

    const isOwner = attempt.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You do not have permission to view this attempt.' });
    }

    const quiz = await Quiz.findById(attempt.quiz);
    const review = quiz ? gradeQuizAttempt(quiz.questions, attempt.answers).review : [];

    return res.json({ attempt, review });
  } catch (err) {
    return next(err);
  }
});

export default router;
