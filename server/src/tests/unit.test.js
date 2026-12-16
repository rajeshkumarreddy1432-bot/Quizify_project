import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../app.js';
import { gradeQuizAttempt } from '../routes/quizRoutes.js';

describe('QUIZIFY Backend Unit & Route Guard Tests', () => {
  it('grades answers accurately and builds per-question review', () => {
    const sampleQuestions = [
      {
        questionText: '2 + 2 = ?',
        options: ['3', '4', '5', '6'],
        correctOptionIndex: 1,
        explanation: 'Two plus two equals four.',
      },
      {
        questionText: 'Capital of France?',
        options: ['Berlin', 'Madrid', 'Paris', 'Rome'],
        correctOptionIndex: 2,
        explanation: 'Paris is the capital of France.',
      },
      {
        questionText: 'Water formula?',
        options: ['H2O', 'CO2', 'O2', 'NaCl'],
        correctOptionIndex: 0,
        explanation: 'Water is H2O.',
      },
    ];

    // Student gets 2 right and leaves 1 unanswered (-1)
    const graded = gradeQuizAttempt(sampleQuestions, [1, 0]);

    assert.equal(graded.score, 1);
    assert.equal(graded.totalQuestions, 3);
    assert.equal(graded.percentage, 33);
    assert.deepEqual(graded.normalizedAnswers, [1, 0, -1]);
    assert.equal(graded.review[0].isCorrect, true);
    assert.equal(graded.review[1].isCorrect, false);
    assert.equal(graded.review[2].selectedOptionIndex, -1);
  });

  it('responds 200 OK on /api/health and 401 on protected routes without token', async () => {
    const app = createApp();

    const healthRes = await request(app).get('/api/health');
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.body.status, 'ok');

    const quizzesRes = await request(app).get('/api/quizzes');
    assert.equal(quizzesRes.status, 401);

    const notFoundRes = await request(app).get('/api/non-existent');
    assert.equal(notFoundRes.status, 404);
  });
});
