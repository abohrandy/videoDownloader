import { updateSetting, getSetting } from '../services/settingsService.js';

const DEFAULTS = [
    { key: 'max_video_duration_minutes', value: '10' },
    { key: 'max_file_size_mb', value: '100' },
    { key: 'anonymous_download_limit_per_hour', value: '5' },
    { key: 'user_download_limit_per_hour', value: '15' },
    { key: 'file_expiry_minutes', value: '30' },
    { key: 'yt_dlp_timeout_seconds', value: '60' }
];

export const initializeSettings = async () => {
    console.log('[Settings] Checking for default settings...');
    for (const item of DEFAULTS) {
        const existing = await getSetting(item.key);
        if (existing === null) {
            await updateSetting(item.key, item.value);
            console.log(`[Settings] Initialized defaults: ${item.key} = ${item.value}`);
        }
    }
    console.log('[Settings] Initialization complete.');
};
