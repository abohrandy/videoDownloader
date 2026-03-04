import pool from '../config/db.js';

export interface User {
    id: number;
    firebase_uid: string;
    email: string | null;
    tier: string;
    created_at: Date;
}

export const createUser = async (firebaseUid: string, email: string | null): Promise<User> => {
    const query = `
    INSERT INTO users (firebase_uid, email)
    VALUES ($1, $2)
    RETURNING *;
  `;
    const values = [firebaseUid, email];
    const { rows } = await pool.query(query, values);
    return rows[0];
};

export const findUserByFirebaseUID = async (firebaseUid: string): Promise<User | null> => {
    const query = 'SELECT * FROM users WHERE firebase_uid = $1;';
    const { rows } = await pool.query(query, [firebaseUid]);
    return rows.length ? rows[0] : null;
};

export const getOrCreateUser = async (firebaseUid: string, email: string | null): Promise<User> => {
    const existingUser = await findUserByFirebaseUID(firebaseUid);
    if (existingUser) {
        return existingUser;
    }
    return createUser(firebaseUid, email);
};
