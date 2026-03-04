import type { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';

dotenv.config();

export const verifyAdminSecret = (req: Request, res: Response, next: NextFunction) => {
    const adminSecret = process.env.ADMIN_SECRET;
    const providedSecret = req.headers['x-admin-secret'];

    if (!adminSecret) {
        console.error('ADMIN_SECRET not set in environment variables.');
        return res.status(500).json({ error: 'Server configuration error' });
    }

    if (providedSecret !== adminSecret) {
        return res.status(401).json({ error: 'Unauthorized: Invalid Admin Secret' });
    }

    next();
};
