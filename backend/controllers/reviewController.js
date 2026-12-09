import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import ProviderProfile from '../models/ProviderProfile.js';
import { asyncHandler, requireFields } from '../middleware/asyncHandler.js';

export const createReview = asyncHandler(async (req, res) => {
  requireFields(req.body, ['bookingId', 'rating']);
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
  }
  const booking = await Booking.findOne({
    _id: req.body.bookingId,
    customerId: req.user._id,
    status: 'completed',
  });
  if (!booking) return res.status(400).json({ message: 'Reviews are only available for your completed bookings' });
  const review = await Review.create({
    customerId: req.user._id,
    providerId: booking.providerId,
    bookingId: booking._id,
    rating,
    comment: req.body.comment || '',
  });
  const stats = await Review.aggregate([
    { $match: { providerId: booking.providerId } },
    { $group: { _id: '$providerId', average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (stats[0]) {
    await ProviderProfile.findOneAndUpdate(
      { userId: booking.providerId },
      { averageRating: Math.round(stats[0].average * 10) / 10, reviewCount: stats[0].count },
    );
  }
  res.status(201).json({ review });
});

export const providerReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ providerId: req.params.id })
    .populate('customerId', 'name')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ reviews });
});

export const myReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ customerId: req.user._id }).select('bookingId');
  res.json({ bookingIds: reviews.map((review) => review.bookingId.toString()) });
});
