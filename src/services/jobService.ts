import pool from '../config/db.js';

export interface JobRecord {
  id: number;
  job_id: string;
  user_id: number | null;
  status: string | null;
  file_path: string | null;
  expires_at: Date | null;
  created_at: Date;
}

export const createJobRecord = async (
  jobId: string,
  userId: number | null,
  status: string | null,
  filePath: string | null,
  expiresAt: Date | null
): Promise<JobRecord> => {
  const query = `
    INSERT INTO jobs (job_id, user_id, status, file_path, expires_at)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *;
  `;
  const values = [jobId, userId, status, filePath, expiresAt];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

export const updateJobStatus = async (jobId: string, status: string): Promise<JobRecord | null> => {
  const query = `
    UPDATE jobs
    SET status = $1
    WHERE job_id = $2
    RETURNING *;
  `;
  const { rows } = await pool.query(query, [status, jobId]);
  return rows.length ? rows[0] : null;
};
export const getJobByJobId = async (jobId: string): Promise<JobRecord | null> => {
  const query = 'SELECT * FROM jobs WHERE job_id = $1;';
  const { rows } = await pool.query(query, [jobId]);
  return rows.length ? rows[0] : null;
};

export const deleteExpiredJobs = async (): Promise<JobRecord[]> => {
  const query = `
    DELETE FROM jobs
    WHERE expires_at < NOW()
    RETURNING *;
  `;
  const { rows } = await pool.query(query);
  return rows;
};
