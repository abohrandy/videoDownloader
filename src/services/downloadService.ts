import pool from '../config/db.js';

export interface DownloadLog {
    id: number;
    user_id: number | null;
    ip_address: string | null;
    source_url: string | null;
    platform: string | null;
    status: string | null;
    file_size: number | null;
    created_at: Date;
}

export const createDownloadLog = async (
    userId: number | null,
    ipAddress: string | null,
    sourceUrl: string | null,
    platform: string | null,
    status: string | null,
    fileSize: number | null
): Promise<DownloadLog> => {
    const query = `
    INSERT INTO downloads (user_id, ip_address, source_url, platform, status, file_size)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *;
  `;
    const values = [userId, ipAddress, sourceUrl, platform, status, fileSize];
    const { rows } = await pool.query(query, values);
    return rows[0];
};
