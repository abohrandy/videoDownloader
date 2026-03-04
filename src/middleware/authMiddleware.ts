import type { Request, Response, NextFunction } from 'express';
import admin from '../config/firebase.js';
import { getOrCreateUser } from '../services/userService.js';

export interface AuthRequest extends Request {
    user?: any;
    dbUser?: any;
}

export const verifyFirebaseUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const idToken = authHeader.split('Bearer ')[1];

        if (!idToken) {
            return next();
        }

        try {
            const decodedToken = await admin.auth().verifyIdToken(idToken);
            req.user = decodedToken;

            // When as authenticated user sends request:
            // create user record in database if not exists.
            const firebaseUid: string = decodedToken.uid;
            const email: string | null = decodedToken.email || null;

            const dbUser = await getOrCreateUser(firebaseUid, email);
            req.dbUser = dbUser;

        } catch (error: any) {
            console.error('Firebase Auth Error:', error.message);
            // In this specific requirement, we don't block anonymous users.
            // We just won't have req.user or req.dbUser attached.
            // Alternatively, you could return 401 if you wanted strictly authenticated routes.
        }
    }

    next();
};
