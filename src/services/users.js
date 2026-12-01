const { pool } = require('../db/pool')

async function findOrCreateUser(username) {
    const { rows } = await pool.query('SELECT * FROM users WHERE username = $1', [username])
    if (rows[0]) return rows[0]

    const inserted = await pool.query(
        'INSERT INTO users (username) VALUES ($1) RETURNING *',
        [username]
    )
    return inserted.rows[0]
}

module.exports = { findOrCreateUser }