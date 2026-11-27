import { pool } from '../config/db.js'

const profileColumns = 'id, name, email, business_name AS "businessName", created_at AS "createdAt", updated_at AS "updatedAt"'
const sessionColumns = `${profileColumns}, session_version AS "sessionVersion"`

export async function createUser({ name, email, businessName, passwordHash }) {
  const { rows } = await pool.query(`
    INSERT INTO users (name, email, business_name, password_hash)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email) DO NOTHING
    RETURNING ${sessionColumns}
  `, [name, email, businessName, passwordHash])
  return rows[0]
}

export async function findUserByEmail(email) {
  const { rows } = await pool.query(`
    SELECT ${sessionColumns}, password_hash AS "passwordHash" FROM users WHERE email = $1
  `, [email])
  return rows[0]
}

export async function findUserById(id) {
  const { rows } = await pool.query(`
    SELECT ${sessionColumns}, password_hash AS "passwordHash" FROM users WHERE id = $1
  `, [id])
  return rows[0]
}

export async function updateProfile(id, { name, businessName }) {
  const { rows } = await pool.query(`
    UPDATE users SET name = $2, business_name = $3, updated_at = clock_timestamp()
    WHERE id = $1 RETURNING ${profileColumns}
  `, [id, name, businessName])
  return rows[0]
}

export async function endSessions(id, sessionVersion) {
  await pool.query(`
    UPDATE users SET session_version = session_version + 1
    WHERE id = $1 AND session_version = $2
  `, [id, sessionVersion])
}

export async function updatePassword(id, { currentHash, passwordHash, sessionVersion }) {
  const { rows } = await pool.query(`
    UPDATE users
    SET password_hash = $2, session_version = session_version + 1, updated_at = clock_timestamp()
    WHERE id = $1 AND password_hash = $3 AND session_version = $4
    RETURNING ${sessionColumns}
  `, [id, passwordHash, currentHash, sessionVersion])
  return rows[0]
}
