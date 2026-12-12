import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { connectDatabase } from './config/db.js';
import User from './models/User.js';
import authRoutes from './routes/authRoutes.js';
import providerRoutes from './routes/providerRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler, notFound } from './middleware/errors.js';

const app = express();
app.disable('x-powered-by');

const clientOrigins = [
  'http://localhost:5173',
  'https://skill-connect-self.vercel.app',
  'https://kamaleshct1-iota.vercel.app',
  ...(process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
];

app.use(cors({
  origin: clientOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
}));

app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', authRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use(notFound);
app.use(errorHandler);

async function ensureAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'SkillConnect Admin' } = process.env;
  if (!ADMIN_EMAIL && !ADMIN_PASSWORD) return;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    throw new Error('Set both ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters');
  }
  const email = ADMIN_EMAIL.toLowerCase().trim();
  const existing = await User.findOne({ email }).select('+password');
  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  if (existing) {
    existing.role = 'admin';
    existing.password = password;
    existing.name = ADMIN_NAME;
    await existing.save();
  } else {
    await User.create({ name: ADMIN_NAME, email, password, role: 'admin' });
  }
}

const port = Number(process.env.PORT) || 5000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Unable to start SkillConnect API: JWT_SECRET must contain at least 32 characters');
  process.exit(1);
}
connectDatabase()
  .then(ensureAdmin)
  .then(() => app.listen(port, () => console.log(`SkillConnect API listening on http://localhost:${port}`)))
  .catch((error) => {
    console.error('Unable to start SkillConnect API:', error.message);
    process.exitCode = 1;
  });
