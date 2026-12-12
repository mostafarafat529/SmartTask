import mongoose from 'mongoose'

/**
 * Connects to MongoDB only when MONGODB_URI is configured.
 * Returns false when the connection is skipped or fails - it never reports a fake success.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    console.warn('[db] MONGODB_URI is not set - skipping database connection.')
    return false
  }

  // Do not attempt a connection while the example placeholders are still present.
  if (/YOUR_[A-Z_]+|<[^>]+>/.test(uri)) {
    console.warn(
      '[db] MONGODB_URI still contains placeholders - skipping database connection. Replace YOUR_DB_USERNAME and YOUR_DB_PASSWORD in backend/.env.',
    )
    return false
  }

  try {
    await mongoose.connect(uri)
    console.log('[db] MongoDB connected successfully.')
    return true
  } catch (error) {
    console.error('[db] MongoDB connection failed:', error.message)
    return false
  }
}
