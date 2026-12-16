import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabaseIfEmpty } from './utils/seedData.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  console.log('Connected to MongoDB');

  // Seed starter subject quizzes and demo accounts if database is empty
  await seedDatabaseIfEmpty();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`QUIZIFY server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start QUIZIFY server:', err.message);
  process.exit(1);
});
