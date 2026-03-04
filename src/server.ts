import express, { type Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import healthRoutes from './routes/healthRoutes.js';
import extractRoutes from './routes/extractRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import downloadRoutes from './routes/downloadRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { startCleanupTask } from './services/cleanupService.js';
import { verifyFirebaseUser } from './middleware/authMiddleware.js';
import { initializeSettings } from './utils/setupSettings.js';
// Import connection pools to initialize them
import pool from './config/db.js';
import redisClient from './config/redis.js';

dotenv.config();

// Start Background Tasks & Init Settings
initializeSettings().catch(err => console.error('Settings init failed:', err));
startCleanupTask();

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(verifyFirebaseUser); // Apply Firebase Auth middleware globally

// Routes
app.use('/health', healthRoutes);
app.use('/extract', extractRoutes);
app.use('/download', downloadRoutes);
app.use('/admin', adminRoutes);
app.use('/', jobRoutes); // Mount at root for /status/:job_id and /file/:file_id

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
});

export default app;
