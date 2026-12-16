import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAdmin, verifyToken } from '../middleware/auth.js';
import Attempt from '../models/Attempt.js';
import Quiz from '../models/Quiz.js';

const router = Router();

// Helper to build a safe quiz summary without leaking correct answers.
function toQuizSummary(quizDoc) {
  return {
    _id: quizDoc._id,
    title: quizDoc.title,
    subject: quizDoc.subject,
    description: quizDoc.description,
    difficulty: quizDoc.difficulty,
    timeLimitMinutes: quizDoc.timeLimitMinutes,
    questionCount: quizDoc.questions?.length || 0,
    createdAt: quizDoc.createdAt,
  };
}

// Helper to grade submitted answers against stored questions.
export function gradeQuizAttempt(questions, submittedAnswers = []) {
  let score = 0;
  const normalizedAnswers = questions.map((_, index) => {
    const raw = submittedAnswers[index];
    return Number.isInteger(raw) ? raw : -1;
  });

  const review = questions.map((question, index) => {
    const selectedOptionIndex = normalizedAnswers[index];
    const isCorrect = selectedOptionIndex === question.correctOptionIndex;
    if (isCorrect) {
      score += 1;
    }

    return {
      questionText: question.questionText,
      options: question.options,
      selectedOptionIndex,
      correctOptionIndex: question.correctOptionIndex,
      isCorrect,
      explanation: question.explanation || '',
    };
  });

  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  return { normalizedAnswers, score, totalQuestions, percentage, review };
}

// GET /api/quizzes — List quizzes with optional ?subject= and ?search= filters
router.get('/', verifyToken, async (req, res, next) => {
  try {
    const { subject, search } = req.query;
    const filter = {};

    if (subject && subject !== 'All') {
      filter.subject = subject;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { subject: regex }, { description: regex }];
    }

    const quizzes = await Quiz.find(filter).sort({ createdAt: -1 });
    return res.json({ quizzes: quizzes.map(toQuizSummary) });
  } catch (err) {
    return next(err);
  }
});

// GET /api/quizzes/:id — Get a single quiz for taking (strips correct answers!)
router.get('/:id', verifyToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    return res.json({
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        subject: quiz.subject,
        description: quiz.description,
        difficulty: quiz.difficulty,
        timeLimitMinutes: quiz.timeLimitMinutes,
        questions: quiz.questions.map((q) => ({
          questionText: q.questionText,
          options: q.options,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/quizzes/:id/admin — Get full quiz including answers for Admin editing
router.get('/:id/admin', verifyToken, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    return res.json({ quiz });
  } catch (err) {
    return next(err);
  }
});

// POST /api/quizzes — Create a new quiz (Admin only)
router.post('/', verifyToken, requireAdmin, async (req, res, next) => {
  try {
    const { title, subject, description, difficulty, timeLimitMinutes, questions } = req.body || {};

    const quiz = await Quiz.create({
      title,
      subject,
      description,
      difficulty,
      timeLimitMinutes,
      questions,
      createdBy: req.user._id,
    });

    return res.status(201).json({ quiz: toQuizSummary(quiz) });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/quizzes/:id — Edit an existing quiz (Admin only)
router.put('/:id', verifyToken, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const { title, subject, description, difficulty, timeLimitMinutes, questions } = req.body || {};

    const updated = await Quiz.findByIdAndUpdate(
      req.params.id,
      { title, subject, description, difficulty, timeLimitMinutes, questions },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    return res.json({ quiz: toQuizSummary(updated) });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/quizzes/:id — Delete a quiz (Admin only)
router.delete('/:id', verifyToken, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const deleted = await Quiz.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    return res.json({ message: 'Quiz deleted successfully.' });
  } catch (err) {
    return next(err);
  }
});

// POST /api/quizzes/:id/submit — Automatic score calculation & attempt saving
router.post('/:id/submit', verifyToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const { answers = [], timeTakenSeconds = 0 } = req.body || {};
    if (!Array.isArray(answers)) {
      return res.status(400).json({ message: 'Answers must be provided as an array.' });
    }

    const graded = gradeQuizAttempt(quiz.questions, answers);

    const attempt = await Attempt.create({
      user: req.user._id,
      quiz: quiz._id,
      quizTitle: quiz.title,
      subject: quiz.subject,
      answers: graded.normalizedAnswers,
      score: graded.score,
      totalQuestions: graded.totalQuestions,
      percentage: graded.percentage,
      timeTakenSeconds: Math.max(0, Number(timeTakenSeconds) || 0),
    });

    return res.status(201).json({
      attempt,
      review: graded.review,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
