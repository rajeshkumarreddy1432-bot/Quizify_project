import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app.js';
import Attempt from '../models/Attempt.js';
import Quiz from '../models/Quiz.js';
import User from '../models/User.js';
import { seedDatabaseIfEmpty } from '../utils/seedData.js';

describe('QUIZIFY Full Stack MongoDB Integration Tests', () => {
  let app;
  let mongoServer;
  let studentToken;
  let adminToken;
  let createdQuizId;
  let attemptId;

  before(async () => {
    let uri = process.env.TEST_MONGO_URI;
    if (!uri) {
      mongoServer = await MongoMemoryServer.create({
        instance: { launchTimeout: 60000 },
      });
      uri = mongoServer.getUri();
    }

    await mongoose.connect(uri);
    await Promise.all([User.deleteMany({}), Quiz.deleteMany({}), Attempt.deleteMany({})]);

    const adminHash = await bcrypt.hash('admin123', 10);
    await User.create({
      name: 'Test Admin',
      email: 'admin@test.edu',
      passwordHash: adminHash,
      role: 'admin',
    });

    app = createApp();
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('registers a student, prevents duplicate emails, and logs in student & admin', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Kiran Rao',
      email: 'kiran@test.edu',
      password: 'password123',
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.user.role, 'student');
    assert.equal(regRes.body.user.passwordHash, undefined);
    studentToken = regRes.body.token;

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Kiran Duplicate',
      email: 'kiran@test.edu',
      password: 'password123',
    });
    assert.equal(dupRes.status, 409);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'kiran@test.edu');

    const adminLoginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@test.edu',
      password: 'admin123',
    });
    assert.equal(adminLoginRes.status, 200);
    assert.equal(adminLoginRes.body.user.role, 'admin');
    adminToken = adminLoginRes.body.token;
  });

  it('enforces admin-only quiz CRUD and hides answers from students', async () => {
    const forbiddenRes = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Unauthorized Quiz' });
    assert.equal(forbiddenRes.status, 403);

    const createRes = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'MongoDB Basics',
        subject: 'Computer Science',
        description: 'Document database essentials',
        difficulty: 'Beginner',
        timeLimitMinutes: 10,
        questions: [
          {
            questionText: 'MongoDB stores records as?',
            options: ['Tables', 'BSON Documents', 'XML Trees', 'CSV Rows'],
            correctOptionIndex: 1,
            explanation: 'MongoDB stores JSON-like BSON documents.',
          },
          {
            questionText: 'Which Mongoose method saves a new document?',
            options: ['Model.create()', 'Model.drop()', 'Model.join()', 'Model.sql()'],
            correctOptionIndex: 0,
            explanation: 'Model.create() validates and inserts documents.',
          },
        ],
      });
    assert.equal(createRes.status, 201);
    createdQuizId = createRes.body.quiz._id;

    // Admin edit fetch includes correctOptionIndex
    const adminFetchRes = await request(app)
      .get(`/api/quizzes/${createdQuizId}/admin`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminFetchRes.status, 200);
    assert.equal(adminFetchRes.body.quiz.questions[0].correctOptionIndex, 1);

    // Admin updates quiz
    const editRes = await request(app)
      .put(`/api/quizzes/${createdQuizId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'MongoDB Fundamentals',
        subject: 'Computer Science',
        description: 'Updated description',
        difficulty: 'Intermediate',
        timeLimitMinutes: 15,
        questions: adminFetchRes.body.quiz.questions,
      });
    assert.equal(editRes.status, 200);
    assert.equal(editRes.body.quiz.title, 'MongoDB Fundamentals');

    // Student list & play fetch strip correctOptionIndex and explanation
    const listRes = await request(app)
      .get('/api/quizzes?subject=Computer%20Science&search=Fundamentals')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.quizzes.length, 1);

    const playRes = await request(app)
      .get(`/api/quizzes/${createdQuizId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(playRes.status, 200);
    assert.equal(playRes.body.quiz.questions[0].correctOptionIndex, undefined);
    assert.equal(playRes.body.quiz.questions[0].explanation, undefined);
  });

  it('auto-calculates scores on submit, saves history, updates leaderboard, and deletes quiz', async () => {
    const submitRes = await request(app)
      .post(`/api/quizzes/${createdQuizId}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers: [1, 0], timeTakenSeconds: 45 });
    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.attempt.score, 2);
    assert.equal(submitRes.body.attempt.totalQuestions, 2);
    assert.equal(submitRes.body.attempt.percentage, 100);
    assert.equal(submitRes.body.review[0].isCorrect, true);
    attemptId = submitRes.body.attempt._id;

    const historyRes = await request(app)
      .get('/api/attempts/my')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(historyRes.status, 200);
    assert.equal(historyRes.body.attempts.length, 1);
    assert.equal(historyRes.body.stats.averagePercentage, 100);
    assert.equal(historyRes.body.stats.totalPoints, 2);

    const detailRes = await request(app)
      .get(`/api/attempts/${attemptId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.review.length, 2);

    const lbRes = await request(app)
      .get('/api/leaderboard?subject=Computer%20Science')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(lbRes.status, 200);
    assert.equal(lbRes.body.leaderboard[0].name, 'Kiran Rao');
    assert.equal(lbRes.body.leaderboard[0].totalPoints, 2);

    const delRes = await request(app)
      .delete(`/api/quizzes/${createdQuizId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delRes.status, 200);

    const afterDelRes = await request(app)
      .get(`/api/quizzes/${createdQuizId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(afterDelRes.status, 404);
  });

  it('seeds starter subject quizzes idempotently via seedDatabaseIfEmpty', async () => {
    await seedDatabaseIfEmpty();
    const firstCount = await Quiz.countDocuments();
    assert.equal(firstCount, 4);

    // Calling again should not duplicate quizzes
    await seedDatabaseIfEmpty();
    const secondCount = await Quiz.countDocuments();
    assert.equal(secondCount, 4);
  });
});
