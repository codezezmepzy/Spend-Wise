
const { Pool } = require('pg')

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10000,
})

pool.on('error', (error) => {
  console.error('Unexpected database error:', error.message)
})

module.exports = pool
