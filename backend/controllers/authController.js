import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ProviderProfile from '../models/ProviderProfile.js';
import { asyncHandler, requireFields } from '../middleware/asyncHandler.js';

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  location: user.location,
});

const tokenFor = (user) => jwt.sign(
  { sub: user._id.toString(), role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
);

export const register = asyncHandler(async (req, res) => {
  requireFields(req.body, ['name', 'email', 'password', 'role']);
  const { name, email, password, role, phone = '', location = '' } = req.body;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }
  if (!['customer', 'provider'].includes(role)) {
    return res.status(400).json({ message: 'Choose customer or provider registration' });
  }
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return res.status(409).json({ message: 'An account with this email already exists' });

  const user = await User.create({
    name: String(name).trim(),
    email: String(email).toLowerCase().trim(),
    password: await bcrypt.hash(password, 12),
    role,
    phone,
    location,
  });
  if (role === 'provider') {
    await ProviderProfile.create({
      userId: user._id,
      category: 'Other',
      description: 'Complete your professional profile to start receiving requests.',
      serviceLocation: location || 'Add your service area',
      pricing: 0,
    });
  }
  res.status(201).json({ token: tokenFor(user), user: safeUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  requireFields(req.body, ['email', 'password']);
  const user = await User.findOne({ email: String(req.body.email).toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect' });
  }
  res.json({ token: tokenFor(user), user: safeUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: safeUser(req.user) });
});

export const updateMe = asyncHandler(async (req, res) => {
  const updates = {};
  for (const key of ['name', 'phone', 'location']) {
    if (typeof req.body[key] === 'string') updates[key] = req.body[key].trim();
  }
  if (!updates.name) return res.status(400).json({ message: 'Name is required' });
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ user: safeUser(user) });
});

export { safeUser };
