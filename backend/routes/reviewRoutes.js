import { Router } from 'express';
import { createReview, myReviews, providerReviews } from '../controllers/reviewController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.post('/', authenticate, authorize('customer'), createReview);
router.get('/mine', authenticate, authorize('customer'), myReviews);
router.get('/provider/:id', providerReviews);
export default router;
