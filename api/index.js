// Vercel serverless entry: wraps the Express app with a cached DB connection.
import app from '../server/src/app.js';
import connectOnce from '../server/src/config/serverlessDb.js';

app.set('trust proxy', 1);

export default async function handler(req, res) {
  try {
    await connectOnce();
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: false, message: 'Database unavailable' }));
    return;
  }
  return app(req, res);
}
