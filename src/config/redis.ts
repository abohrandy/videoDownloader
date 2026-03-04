import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

// Connect to Redis (async)
(async () => {
    if (process.env.REDIS_URL) {
        try {
            await redisClient.connect();
            console.log('Connected to Redis');
        } catch (error) {
            console.error('Failed to connect to Redis:', error);
        }
    } else {
        console.warn('REDIS_URL not provided, skipping Redis connection');
    }
})();

export default redisClient;
