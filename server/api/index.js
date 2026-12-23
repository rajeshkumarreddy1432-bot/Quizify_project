import 'dotenv/config';
import { createApp } from '../src/app.js';

// Export the Express app directly as a Vercel Serverless Function handler.
const app = createApp();
export default app;
