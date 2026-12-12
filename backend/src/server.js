import 'dotenv/config'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { connectDB } from './config/db.js'
import routes from './routes/index.js'

const app = express()
const port = Number(process.env.PORT) || 5000
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'

app.use(cors({ origin: frontendUrl, credentials: true }))
app.use(cookieParser())
app.use(express.json())

app.use('/api', routes)

// Invalid routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    data: {},
  })
})

// Centralized error handler
app.use((error, _req, res, _next) => {
  console.error('[error]', error.message)

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'field'
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}`,
      data: {},
    })
  }

  const status = error.status || 500
  res.status(status).json({
    success: false,
    message: status === 500 ? 'Internal Server Error' : error.message,
    data: {},
  })
})

const startServer = async () => {
  try {
    await connectDB()

    app.listen(port, () => {
      console.log(`[server] Running on port ${port}`)
    })
  } catch (error) {
    console.error('[server] Failed to start:', error)
    process.exit(1)
  }
}

startServer()
