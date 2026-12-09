import ProviderProfile from '../models/ProviderProfile.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import { asyncHandler, requireFields } from '../middleware/asyncHandler.js';

const profileFields = ['category', 'description', 'serviceLocation', 'pricing'];

export const listProviders = asyncHandler(async (req, res) => {
  const { q = '', skill = '', category = '', location = '', minRating = '' } = req.query;
  const filter = {};
  if (category) filter.category = new RegExp(String(category).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (location) filter.serviceLocation = new RegExp(String(location).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (skill) filter.skills = new RegExp(String(skill).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (minRating) filter.averageRating = { $gte: Number(minRating) };
  filter.verificationStatus = 'verified';
  if (req.query.available !== 'false') filter.availability = true;
  if (q) {
    const safeQuery = String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const users = await User.find({ name: new RegExp(safeQuery, 'i'), role: 'provider' }).select('_id');
    filter.$or = [
      { category: new RegExp(safeQuery, 'i') },
      { skills: new RegExp(safeQuery, 'i') },
      { description: new RegExp(safeQuery, 'i') },
      { serviceLocation: new RegExp(safeQuery, 'i') },
      { userId: { $in: users.map((user) => user._id) } },
    ];
  }
  const profiles = await ProviderProfile.find(filter)
    .populate('userId', 'name location')
    .sort({ averageRating: -1, createdAt: -1 })
    .limit(60);
  res.json({ providers: profiles });
});

export const getProvider = asyncHandler(async (req, res) => {
  const profile = await ProviderProfile.findOne({
    $or: [{ _id: req.params.id }, { userId: req.params.id }],
  })  .populate('userId', 'name location createdAt');
  if (!profile || !profile.userId || profile.verificationStatus !== 'verified') {
    return res.status(404).json({ message: 'Provider not found' });
  }
  const reviews = await Review.find({ providerId: profile.userId._id })
    .populate('customerId', 'name')
    .sort({ createdAt: -1 })
    .limit(30);
  res.json({ provider: profile, reviews });
});

export const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await ProviderProfile.findOne({ userId: req.user._id }).populate('userId', 'name email phone location');
  if (!profile) return res.status(404).json({ message: 'Provider profile not found' });
  res.json({ provider: profile });
});

export const saveMyProfile = asyncHandler(async (req, res) => {
  requireFields(req.body, profileFields);
  const pricing = Number(req.body.pricing);
  const experience = Number(req.body.experience || 0);
  if (!Number.isFinite(pricing) || pricing < 0 || !Number.isFinite(experience) || experience < 0) {
    return res.status(400).json({ message: 'Pricing and experience must be valid non-negative numbers' });
  }
  const skills = Array.isArray(req.body.skills)
    ? req.body.skills.map((skill) => String(skill).trim()).filter(Boolean).slice(0, 20)
    : String(req.body.skills || '').split(',').map((skill) => skill.trim()).filter(Boolean).slice(0, 20);
  const profile = await ProviderProfile.findOneAndUpdate(
    { userId: req.user._id },
    {
      category: String(req.body.category).trim(),
      description: String(req.body.description).trim(),
      serviceLocation: String(req.body.serviceLocation).trim(),
      pricing,
      experience,
      skills,
      availability: req.body.availability !== false && req.body.availability !== 'false',
    },
    { new: true, runValidators: true, upsert: true, setDefaultsOnInsert: true },
  ).populate('userId', 'name email phone location');
  if (req.body.name || req.body.phone || req.body.location) {
    const updates = {};
    for (const key of ['name', 'phone', 'location']) {
      if (typeof req.body[key] === 'string') updates[key] = req.body[key].trim();
    }
    if (Object.keys(updates).length) await User.findByIdAndUpdate(req.user._id, updates, { runValidators: true });
  }
  res.json({ provider: profile });
});
