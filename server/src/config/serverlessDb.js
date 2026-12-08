// Cached MongoDB connection for serverless runtimes (Vercel): reuses one
// connection across warm invocations instead of exiting on failure.
import mongoose from 'mongoose';
import { initializeHabijabiCatalog } from '../seed/habijabiCatalog.js';

let pending = globalThis.__luxeMongo;

export default async function connectOnce() {
  if (!pending) {
    pending = mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    }).then(initializeHabijabiCatalog);
    globalThis.__luxeMongo = pending;
  }
  try {
    await pending;
  } catch (err) {
    pending = globalThis.__luxeMongo = undefined;
    throw err;
  }
}
