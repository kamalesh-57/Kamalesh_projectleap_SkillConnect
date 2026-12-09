import Booking from '../models/Booking.js';
import ProviderProfile from '../models/ProviderProfile.js';
import { asyncHandler, requireFields } from '../middleware/asyncHandler.js';

export const createBooking = asyncHandler(async (req, res) => {
  requireFields(req.body, ['providerId', 'service', 'description', 'requestedDate', 'requestedLocation']);
  const profile = await ProviderProfile.findOne({ userId: req.body.providerId, verificationStatus: 'verified' });
  if (!profile) return res.status(404).json({ message: 'Verified provider not found' });
  if (!profile.availability) return res.status(409).json({ message: 'This provider is currently unavailable' });
  if (profile.userId.equals(req.user._id)) return res.status(400).json({ message: 'You cannot book yourself' });
  const requestedDate = new Date(req.body.requestedDate);
  if (Number.isNaN(requestedDate.getTime()) || requestedDate < new Date()) {
    return res.status(400).json({ message: 'Choose a valid future date and time' });
  }
  const booking = await Booking.create({
    customerId: req.user._id,
    providerId: profile.userId,
    service: req.body.service,
    description: req.body.description,
    requestedDate,
    requestedLocation: req.body.requestedLocation,
  });
  res.status(201).json({ booking });
});

export const customerBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ customerId: req.user._id })
    .populate('providerId', 'name location')
    .sort({ createdAt: -1 });
  res.json({ bookings });
});

export const providerBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ providerId: req.user._id })
    .populate('customerId', 'name email phone location')
    .sort({ requestedDate: 1, createdAt: -1 });
  res.json({ bookings });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  let allowed = false;
  if (req.user.role === 'provider' && booking.providerId.equals(req.user._id)) {
    allowed = (booking.status === 'pending' && ['accepted', 'rejected'].includes(status))
      || (booking.status === 'accepted' && status === 'completed');
  }
  if (req.user.role === 'customer' && booking.customerId.equals(req.user._id)) {
    allowed = booking.status === 'pending' && status === 'cancelled';
  }
  if (!allowed) return res.status(403).json({ message: 'This status change is not allowed' });
  booking.status = status;
  await booking.save();
  res.json({ booking });
});

export const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (!booking.customerId.equals(req.user._id) || booking.status !== 'pending') {
    return res.status(403).json({ message: 'Only your pending requests can be cancelled' });
  }
  booking.status = 'cancelled';
  await booking.save();
  res.json({ booking });
});
