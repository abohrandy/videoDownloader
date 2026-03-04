import pool from '../config/db.js';

export interface Setting {
    id: number;
    key: string;
    value: string | null;
    updated_at: Date;
}

export const getSetting = async (key: string): Promise<string | null> => {
    const query = 'SELECT value FROM settings WHERE key = $1;';
    const { rows } = await pool.query(query, [key]);
    return rows.length ? rows[0].value : null;
};

export const getNumberSetting = async (key: string, defaultValue: number): Promise<number> => {
    const val = await getSetting(key);
    if (val === null) return defaultValue;
    const parsed = parseInt(val, 10);
    return isNaN(parsed) ? defaultValue : parsed;
};

export const getAllSettings = async (): Promise<Setting[]> => {
    const query = 'SELECT * FROM settings ORDER BY key;';
    const { rows } = await pool.query(query);
    return rows;
};

export const updateSetting = async (key: string, value: string): Promise<Setting> => {
    const query = `
    INSERT INTO settings (key, value)
    VALUES ($1, $2)
    ON CONFLICT (key)
    DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    RETURNING *;
  `;
    const { rows } = await pool.query(query, [key, value]);
    return rows[0];
};
