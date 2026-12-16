import { Router } from 'express';
import { verifyToken } from '../middleware/auth.js';
import Attempt from '../models/Attempt.js';

const router = Router();

// GET /api/leaderboard — Aggregates student scores globally or filtered by ?subject=
router.get('/', verifyToken, async (req, res, next) => {
  try {
    const { subject } = req.query;
    const matchStage = {};

    if (subject && subject !== 'All') {
      matchStage.subject = subject;
    }

    const [leaderboard, subjects] = await Promise.all([
      Attempt.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$user',
            totalPoints: { $sum: '$score' },
            attemptsCount: { $sum: 1 },
            averagePercentage: { $avg: '$percentage' },
            bestPercentage: { $max: '$percentage' },
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'userDoc',
          },
        },
        { $unwind: '$userDoc' },
        {
          $project: {
            _id: 0,
            userId: { $toString: '$_id' },
            name: '$userDoc.name',
            totalPoints: 1,
            attemptsCount: 1,
            averagePercentage: { $round: ['$averagePercentage', 0] },
            bestPercentage: 1,
          },
        },
        { $sort: { totalPoints: -1, averagePercentage: -1, attemptsCount: -1 } },
        { $limit: 50 },
      ]),
      Attempt.distinct('subject'),
    ]);

    return res.json({
      leaderboard,
      subjects: subjects.sort(),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
