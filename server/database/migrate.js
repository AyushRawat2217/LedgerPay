import { readdir, readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { pool, withTransaction } from '../src/config/db.js'

const migrationsDirectory = new URL('./migrations/', import.meta.url)

export async function migrate() {
  const filenames = (await readdir(migrationsDirectory)).filter(name => name.endsWith('.sql')).sort()

  return withTransaction(async client => {
    await client.query('SELECT pg_advisory_xact_lock($1)', [481701])
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )
    `)
    const { rows } = await client.query('SELECT name FROM schema_migrations')
    const applied = new Set(rows.map(row => row.name))
    const installed = []

    for (const filename of filenames) {
      if (applied.has(filename)) continue
      await client.query(await readFile(new URL(filename, migrationsDirectory), 'utf8'))
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [filename])
      installed.push(filename)
    }
    return installed
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const installed = await migrate()
    console.log(installed.length ? `Applied: ${installed.join(', ')}` : 'Database is up to date.')
  } catch (error) {
    console.error('Migration failed.', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}
