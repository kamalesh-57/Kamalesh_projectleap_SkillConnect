import Booking from '../models/Booking.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ role: { $ne: 'admin' } }).select('-password').sort({ createdAt: -1 }).limit(500);
  res.json({ users });
});

export const getProviders = asyncHandler(async (req, res) => {
  const providers = await ProviderProfile.find().populate('userId', 'name email phone location').sort({ createdAt: -1 }).limit(500);
  res.json({ providers });
});

export const verifyProvider = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['verified', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ message: 'Status must be verified, rejected, or pending' });
  }
  const existing = await ProviderProfile.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Provider listing not found' });
  if (status === 'verified' && (
    existing.category === 'Other'
    || !existing.description
    || existing.description.startsWith('Complete your professional profile')
    || !existing.serviceLocation
    || existing.serviceLocation === 'Add your service area'
    || existing.pricing <= 0
  )) {
    return res.status(400).json({ message: 'The provider must complete their service profile before verification' });
  }
  const provider = await ProviderProfile.findByIdAndUpdate(
    req.params.id,
    { verificationStatus: status },
    { new: true, runValidators: true },
  ).populate('userId', 'name email');
  if (!provider) return res.status(404).json({ message: 'Provider listing not found' });
  res.json({ provider });
});

export const deleteProviderListing = asyncHandler(async (req, res) => {
  const provider = await ProviderProfile.findByIdAndDelete(req.params.id);
  if (!provider) return res.status(404).json({ message: 'Provider listing not found' });
  res.json({ message: 'Provider listing removed' });
});

export const getBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate('customerId', 'name email')
    .populate('providerId', 'name email')
    .sort({ createdAt: -1 })
    .limit(1000);
  res.json({ bookings });
});

export const getReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('customerId', 'name email')
    .populate('providerId', 'name email')
    .sort({ createdAt: -1 })
    .limit(1000);
  res.json({ reviews });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === 'admin') return res.status(404).json({ message: 'User not found' });
  const bookings = await Booking.find({ $or: [{ customerId: user._id }, { providerId: user._id }] }).select('_id');
  const bookingIds = bookings.map((booking) => booking._id);
  await Promise.all([
    Review.deleteMany({ $or: [{ customerId: user._id }, { providerId: user._id }, { bookingId: { $in: bookingIds } }] }),
    Booking.deleteMany({ $or: [{ customerId: user._id }, { providerId: user._id }] }),
    ProviderProfile.deleteOne({ userId: user._id }),
    User.deleteOne({ _id: user._id }),
  ]);
  res.json({ message: 'User and associated records removed' });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  const stats = await Review.aggregate([
    { $match: { providerId: review.providerId } },
    { $group: { _id: '$providerId', average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await ProviderProfile.findOneAndUpdate(
    { userId: review.providerId },
    { averageRating: stats[0] ? Math.round(stats[0].average * 10) / 10 : 0, reviewCount: stats[0]?.count || 0 },
  );
  res.json({ message: 'Review removed' });
});

export const getStats = asyncHandler(async (req, res) => {
  const [customers, providers, bookings, pendingVerification] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'provider' }),
    Booking.countDocuments(),
    ProviderProfile.countDocuments({ verificationStatus: 'pending' }),
  ]);
  res.json({ stats: { customers, providers, bookings, pendingVerification } });
});
