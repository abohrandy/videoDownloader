import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : null;

if (serviceAccount) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
    console.log('Firebase Admin initialized with service account.');
} else {
    // If no service account is provided, we can't verify tokens
    // In a local/test environment, you might want to mock this
    console.warn('FIREBASE_SERVICE_ACCOUNT not provided. Firebase Auth verification will be disabled.');
}

export default admin;
