import cron from 'node-cron';
import { deleteExpiredJobs } from './jobService.js';
import { getNumberSetting } from './settingsService.js';
import fs from 'fs';
import path from 'path';

// Storage directory
const DOWNLOADS_DIR = '/tmp/downloads';

// Ensure the directory exists
if (!fs.existsSync(DOWNLOADS_DIR)) {
    fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

export const startCleanupTask = () => {
    // Run every 5 minutes
    cron.schedule('*/5 * * * *', async () => {
        console.log('[Cleanup] Starting scheduled cleanup task...');
        try {
            // 1. Delete expired jobs from database and get the deleted records
            const deletedJobs = await deleteExpiredJobs();

            if (deletedJobs.length > 0) {
                console.log(`[Cleanup] Found ${deletedJobs.length} expired jobs to delete.`);

                // 2. Delete associated files from disk
                for (const job of deletedJobs) {
                    if (job.file_path) {
                        const absolutePath = path.resolve(job.file_path);
                        if (fs.existsSync(absolutePath)) {
                            try {
                                fs.unlinkSync(absolutePath);
                                console.log(`[Cleanup] Deleted file: ${absolutePath}`);
                            } catch (fileErr: any) {
                                console.error(`[Cleanup] Failed to delete file ${absolutePath}:`, fileErr.message);
                            }
                        }
                    }
                }
            } else {
                console.log('[Cleanup] No expired jobs found.');
            }

            console.log('[Cleanup] Scheduled cleanup task completed.');
        } catch (error: any) {
            console.error('[Cleanup] Error during cleanup task:', error.message);
        }
    });

    console.log('[Cleanup] Cleanup service initialized.');
};
