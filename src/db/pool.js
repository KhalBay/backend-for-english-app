const { Pool } = require('pg')
const { db } = require('../config/env')

const pool = new Pool(db)

pool.on('error', (err) => {
    console.error('Unexpected PG pool error:', err)
})

async function ping() {
    await pool.query('SELECT 1')
}

module.exports = { pool, ping }