import type { Request, Response } from 'express';
import { getJobByJobId } from '../services/jobService.js';
import path from 'path';
import fs from 'fs';

export const getStatus = async (req: Request, res: Response) => {
    const { job_id } = req.params;

    if (typeof job_id !== 'string') {
        return res.status(400).json({ error: 'Invalid job_id' });
    }

    try {
        const job = await getJobByJobId(job_id);
        if (!job) {
            return res.status(404).json({ error: 'Job not found' });
        }
        return res.json({
            job_id: job.job_id,
            status: job.status,
            created_at: job.created_at,
            expires_at: job.expires_at,
        });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
};

export const serveFile = async (req: Request, res: Response) => {
    const { file_id } = req.params; // Using job_id as file_id for lookup

    if (typeof file_id !== 'string') {
        return res.status(400).json({ error: 'Invalid file_id' });
    }

    try {
        const job = await getJobByJobId(file_id);
        if (!job || !job.file_path) {
            return res.status(404).json({ error: 'File not found or job has no file' });
        }

        // Ensure the path is absolute or relative to the project root
        // The requirement says /tmp/downloads
        const absolutePath = path.resolve(job.file_path);

        if (!fs.existsSync(absolutePath)) {
            return res.status(404).json({ error: 'File does not exist on disk' });
        }

        return res.download(absolutePath);
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
};
