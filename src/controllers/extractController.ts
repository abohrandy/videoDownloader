import type { Request, Response } from 'express';
import { extractMetadata } from '../services/ytdlpService.js';
import { getNumberSetting } from '../services/settingsService.js';

export const extract = async (req: Request, res: Response) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        // 1. Extract metadata
        const metadata = await extractMetadata(url);

        // 2. Check duration limit from settings (converted to seconds)
        const maxDurationMinutes = await getNumberSetting('max_video_duration_minutes', 10);
        const maxDurationSeconds = maxDurationMinutes * 60;

        if (metadata.duration > maxDurationSeconds) {
            return res.status(403).json({
                error: `Video duration (${metadata.duration}s) exceeds the limit (${maxDurationSeconds}s).`,
                metadata,
            });
        }

        // 3. Return structured response
        return res.json(metadata);
    } catch (error: any) {
        return res.status(422).json({ error: error.message });
    }
};
