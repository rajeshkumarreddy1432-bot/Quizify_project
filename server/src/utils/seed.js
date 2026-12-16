import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { seedDatabaseIfEmpty } from './seedData.js';

async function runSeed() {
  await connectDB();
  await seedDatabaseIfEmpty();
  console.log('QUIZIFY starter data check/seed complete.');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
