
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const pool = require('./db')

const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
}))

app.use(express.json())

app.get('/', (req, res) => {
  res.send('SpendWise Backend is running!')
})

app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'SpendWise API is working properly!',
  })
})

// Test Supabase database connection
app.get('/api/db-check', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS current_time')

    res.json({
      status: 'success',
      message: 'Connected to Supabase PostgreSQL!',
      databaseTime: result.rows[0].current_time,
    })
  } catch (error) {
    console.error('Database connection failed:', error.message)

    res.status(500).json({
      status: 'error',
      message: 'Database connection failed. Check the server configuration.',
    })
  }
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`SpendWise server running on port ${PORT}`)
})
