import { Router } from 'express';
import {
  createBooking,
  customerBookings,
  deleteBooking,
  providerBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.post('/', authenticate, authorize('customer'), createBooking);
router.get('/customer', authenticate, authorize('customer'), customerBookings);
router.get('/provider', authenticate, authorize('provider'), providerBookings);
router.put('/:id/status', authenticate, authorize('customer', 'provider'), updateBookingStatus);
router.delete('/:id', authenticate, authorize('customer'), deleteBooking);
export default router;
