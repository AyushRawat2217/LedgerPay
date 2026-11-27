export async function claimKey(client, { userId, operation, key, hash }) {
  const { rows } = await client.query(`
    INSERT INTO idempotency_keys (user_id, operation, idempotency_key, request_hash)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (user_id, operation, idempotency_key) DO NOTHING
    RETURNING id
  `, [userId, operation, key, hash])
  return rows[0]?.id
}

export async function findKey(client, { userId, operation, key }) {
  const { rows } = await client.query(`
    SELECT request_hash AS hash, response_status AS status, response_body AS body
    FROM idempotency_keys WHERE user_id = $1 AND operation = $2 AND idempotency_key = $3
  `, [userId, operation, key])
  return rows[0]
}

export async function storeResult(client, id, { status, body }) {
  await client.query(`
    UPDATE idempotency_keys SET response_status = $2, response_body = $3 WHERE id = $1
  `, [id, status, JSON.stringify(body)])
}
