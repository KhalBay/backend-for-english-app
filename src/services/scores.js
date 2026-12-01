const { pool } = require('../db/pool')

async function listScores({ game } = {}) {
    let query = 'SELECT * FROM scores'
    const params = []
    if (game) {
        query += ' WHERE game_name = $1'
        params.push(game)
    }
    const { rows } = await pool.query(query, params)
    return rows
}

async function upsertScore({ game, agent, time, mistakes, wordSet }) {
    const existing = await pool.query(
        'SELECT * FROM scores WHERE game_name = $1 AND agent = $2 AND wordSet = $3',
        [game, agent, wordSet]
    )

    if (existing.rows.length > 0) {
        const current = existing.rows[0]
        if (time < current.time) {
            await pool.query(
                'UPDATE scores SET time = $1, mistakes = $2 WHERE id = $3',
                [time, mistakes, current.id]
            )
            return { updated: true, record: { agent, time, mistakes } }
        }
        return { updated: false, record: current }
    }

    await pool.query(
        'INSERT INTO scores (game_name, agent, time, mistakes, wordSet) VALUES ($1, $2, $3, $4, $5)',
        [game, agent, time, mistakes, wordSet]
    )
    return { updated: true, created: true, record: { agent, time, mistakes } }
}

module.exports = { listScores, upsertScore }