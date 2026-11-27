import { app } from './app.js'
import { pool } from './config/db.js'
import { assertServerConfig, env } from './config/env.js'

assertServerConfig()

const server = app.listen(env.port, env.host, () => {
  console.log(`LedgerPay API listening at http://${env.host}:${env.port}`)
})

function shutdown() {
  server.close(async () => {
    await pool.end()
  })
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
