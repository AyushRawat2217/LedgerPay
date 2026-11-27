import { fileURLToPath } from 'node:url'
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { handleError, notFound } from './middleware/errors.js'
import { requestInfo } from './middleware/requestInfo.js'
import { apiRateLimit, protectFromCsrf } from './middleware/security.js'
import { authRoutes } from './routes/authRoutes.js'
import { paymentRoutes } from './routes/paymentRoutes.js'
import { refundRoutes } from './routes/refundRoutes.js'
import { dashboardRoutes } from './routes/dashboardRoutes.js'
import { transactionRoutes } from './routes/transactionRoutes.js'
import { systemRoutes } from './routes/systemRoutes.js'

export const app = express()

app.disable('x-powered-by')
app.set('trust proxy', env.trustProxyHops || false)
app.use(requestInfo)
app.use(helmet())
app.use('/api', (_request, response, next) => {
  response.set('Cache-Control', 'no-store')
  next()
})
app.use('/api', apiRateLimit, protectFromCsrf, express.json({ limit: '32kb' }), cookieParser())
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/payments', paymentRoutes)
app.use('/api/v1/refunds', refundRoutes)
app.use('/api/v1/transactions', transactionRoutes)
app.use('/api/v1/dashboard', dashboardRoutes)
app.use('/api/v1', systemRoutes)
app.use('/api', notFound)

if (env.production) {
  const clientDirectory = fileURLToPath(new URL('../../client/dist/', import.meta.url))
  app.use(express.static(clientDirectory, { index: false, redirect: false }))
  app.use('/assets', notFound)
  app.get('/{*path}', (request, response, next) => {
    if (!request.accepts('html')) return next()
    response.set('Cache-Control', 'no-cache')
    response.sendFile('index.html', { root: clientDirectory })
  })
}

app.use(notFound)
app.use(handleError)
