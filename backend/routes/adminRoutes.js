import { Router } from 'express';
import {
  deleteReview,
  deleteProviderListing,
  deleteUser,
  getBookings,
  getProviders,
  getReviews,
  getStats,
  getUsers,
  verifyProvider,
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, authorize('admin'));
router.get('/users', getUsers);
router.get('/providers', getProviders);
router.put('/providers/:id/verify', verifyProvider);
router.delete('/providers/:id', deleteProviderListing);
router.get('/bookings', getBookings);
router.get('/reviews', getReviews);
router.get('/stats', getStats);
router.delete('/users/:id', deleteUser);
router.delete('/reviews/:id', deleteReview);
export default router;
