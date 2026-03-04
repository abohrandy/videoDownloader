import type { Response, NextFunction } from 'express';
import redisClient from '../config/redis.js';
import type { AuthRequest } from './authMiddleware.js';

import { getNumberSetting } from '../services/settingsService.js';

const RATE_LIMIT_PREFIX = 'rate_limit:download:';
const WINDOW_SECONDS = 3600; // 1 hour

export const rateLimitDownload = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const isLogged = !!req.dbUser;

    // Fetch limits from DB
    const anonymousLimit = await getNumberSetting('anonymous_download_limit_per_hour', 5);
    const userLimit = await getNumberSetting('user_download_limit_per_hour', 15);

    const identifier = isLogged ? `user:${req.dbUser.id}` : `ip:${req.ip}`;
    const key = `${RATE_LIMIT_PREFIX}${identifier}`;
    const limit = isLogged ? userLimit : anonymousLimit;

    try {
        // Increment the counter for this identifier
        const current = await redisClient.incr(key);

        if (current === 1) {
            // Set expiration on the first request in the window
            await redisClient.expire(key, WINDOW_SECONDS);
        }

        if (current > limit) {
            return res.status(429).json({
                error: 'Rate limit exceeded',
                message: `You have reached the maximum of ${limit} downloads per hour.`,
                retry_after: await redisClient.ttl(key),
            });
        }

        next();
    } catch (error: any) {
        console.error('Rate limiting error:', error.message);
        // On Redis error, we should probably fail open to not block users, 
        // or fail closed depending on security requirements. 
        // Failing open here for better UX.
        next();
    }
};
