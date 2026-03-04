import { execFile } from 'child_process';
import { promisify } from 'util';

import { getNumberSetting } from './settingsService.js';

const execFilePromise = promisify(execFile);

export interface VideoMetadata {
    title: string;
    thumbnail: string;
    duration: number;
    platform: string;
    formats: any[];
}

export const extractMetadata = async (url: string): Promise<VideoMetadata> => {
    try {
        const timeoutSeconds = await getNumberSetting('yt_dlp_timeout_seconds', 60);

        // Using execFile is safer than exec because it separates the command and arguments, 
        // preventing shell injection.
        const { stdout } = await execFilePromise('yt-dlp', [
            '--dump-json',
            '--no-playlist',
            url
        ], { timeout: timeoutSeconds * 1000 });
        const data = JSON.parse(stdout);

        return {
            title: data.title,
            thumbnail: data.thumbnail,
            duration: data.duration, // in seconds
            platform: data.extractor_key,
            formats: (data.formats || []).map((f: any) => ({
                format_id: f.format_id,
                extension: f.ext,
                resolution: f.resolution,
                filesize: f.filesize || f.filesize_approx,
                vcodec: f.vcodec,
                acodec: f.acodec,
            })),
        };
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            console.error('yt-dlp command not found. Please ensure it is installed and in your PATH.');
            throw new Error('Server dependency error: yt-dlp is not installed.');
        }
        console.error('yt-dlp extraction error:', error.message);
        throw new Error('Failed to extract metadata from the provided URL. Ensure the URL is valid and supported.');
    }
};
