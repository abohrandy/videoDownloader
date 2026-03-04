import { Router } from 'express';
import { getAdminSettings, updateAdminSettings } from '../controllers/adminController.js';
import { verifyAdminSecret } from '../middleware/adminAuth.js';

const router = Router();

// Protect all admin routes
router.use(verifyAdminSecret);

router.get('/settings', getAdminSettings);
router.post('/settings/update', updateAdminSettings);

export default router;
