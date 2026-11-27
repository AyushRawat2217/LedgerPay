import { pool } from '../config/db.js'

export function addDateFilters(filters, timestamp, { from, to }) {
  if (from) filters.add(index => `${timestamp} >= $${index}::date`, from)
  if (to) filters.add(index => `${timestamp} < $${index}::date + 1`, to)
}

export function merchantFilters(userId) {
  const values = [userId]
  const conditions = ['p.user_id = $1']
  return {
    values,
    add(condition, value) {
      values.push(value)
      conditions.push(condition(values.length))
    },
    get where() {
      return conditions.join(' AND ')
    }
  }
}

export async function paginate({ columns, tables, filters, orderBy, options }, client = pool) {
  const { page = 1, limit = 20, sort = 'desc' } = options
  const direction = sort === 'asc' ? 'ASC' : 'DESC'
  const params = [...filters.values, limit, (page - 1) * limit]
  const { rows } = await client.query(`
    WITH matching AS (
      SELECT ${columns} FROM ${tables} WHERE ${filters.where}
    ), page_items AS (
      SELECT * FROM matching ORDER BY ${orderBy} ${direction}, id ${direction}
      LIMIT $${params.length - 1} OFFSET $${params.length}
    )
    SELECT
      (SELECT count(*)::text FROM matching) AS total,
      COALESCE((SELECT json_agg(page_items ORDER BY ${orderBy} ${direction}, id ${direction}) FROM page_items), '[]') AS items
  `, params)
  const { total, items } = rows[0]
  return { items, page, limit, total: Number(total) }
}
