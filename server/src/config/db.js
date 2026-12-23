import mongoose from 'mongoose';

const globalCache = globalThis.__quizifyMongoose || {
  conn: null,
  promise: null,
};

globalThis.__quizifyMongoose = globalCache;

// Connects to MongoDB and caches the connection across serverless invocations.
export async function connectDB(mongoUri) {
  if (mongoose.connection.readyState === 1) {
    globalCache.conn = mongoose.connection;
    return globalCache.conn;
  }

  // Clear stale cache entries if Mongoose has disconnected.
  if (mongoose.connection.readyState === 0) {
    globalCache.conn = null;
    globalCache.promise = null;
  }

  const uri = mongoUri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quizify';

  // Ensure Mongoose uses the "quizify" database when the URI path omits a database name.
  let connectOptions = {};
  try {
    const parsed = new URL(uri);
    if (!parsed.pathname || parsed.pathname === '/') {
      connectOptions = { dbName: 'quizify' };
    }
  } catch {
    // Non-standard URI strings are passed through as-is; Mongoose will validate them.
  }

  if (!globalCache.promise) {
    mongoose.set('strictQuery', true);
    globalCache.promise = mongoose
      .connect(uri, connectOptions)
      .then((mongooseInstance) => mongooseInstance.connection);
  }

  try {
    globalCache.conn = await globalCache.promise;
  } catch (err) {
    globalCache.promise = null;
    globalCache.conn = null;
    throw err;
  }

  return globalCache.conn;
}
