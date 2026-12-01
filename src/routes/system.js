const express = require('express')
const asyncHandler = require('../utils/asyncHandler')
const { pool, ping } = require('../db/pool')

const router = express.Router()

router.get('/test', (req, res) => res.send('Test!'))

router.get('/db', asyncHandler(async (req, res) => {
    const users = await pool.query('SELECT * FROM users')
    const scores = await pool.query('SELECT * FROM scores')
    res.json({ users: users.rows, scores: scores.rows })
}))

router.get('/health', asyncHandler(async (req, res) => {
    await ping()
    res.status(200).send('DB connection OK')
}))

module.exports = router