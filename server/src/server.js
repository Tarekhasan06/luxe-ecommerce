import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { initializeHabijabiCatalog } from './seed/habijabiCatalog.js';
import connectDB from './config/db.js';

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
  process.exit(1);
});

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await initializeHabijabiCatalog();
  const server = app.listen(PORT, () => {
    console.log(`Habijabi API server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });

  process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION:', err);
    server.close(() => process.exit(1));
  });
};

start();
