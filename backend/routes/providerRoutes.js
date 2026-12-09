import { Router } from 'express';
import { getMyProfile, getProvider, listProviders, saveMyProfile } from '../controllers/providerController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.get('/', listProviders);
router.get('/my-profile', authenticate, authorize('provider'), getMyProfile);
router.post('/profile', authenticate, authorize('provider'), saveMyProfile);
router.put('/profile', authenticate, authorize('provider'), saveMyProfile);
router.get('/:id', getProvider);
export default router;
