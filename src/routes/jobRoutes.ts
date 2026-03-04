import { Router } from 'express';
import { getStatus, serveFile } from '../controllers/jobController.js';

const router = Router();

router.get('/status/:job_id', getStatus);
router.get('/file/:file_id', serveFile);

export default router;
