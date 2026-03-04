import { Router } from 'express';
import { downloadVideo } from '../controllers/downloadController.js';
import { rateLimitDownload } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.post('/', rateLimitDownload, downloadVideo);

export default router;
