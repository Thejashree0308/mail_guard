import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import authRoutes from './src/routes/auth.js';
import analysisRoutes from './src/routes/analysis.js';

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({ origin: '*', credentials: false }));
app.use(express.json({ limit: '1mb' }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

app.use('/api/auth', authRoutes);
app.use('/api/analyze', analysisRoutes);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/mailguard_mern';
const PORT = process.env.PORT || 5000;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`MailGuard MERN API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error', err.message);
    process.exit(1);
  });
