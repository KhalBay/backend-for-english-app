const express = require('express')
const jwt = require('jsonwebtoken')
const asyncHandler = require('../utils/asyncHandler')
const { findOrCreateUser } = require('../services/users')
const { jwtSecret, jwtExpiresIn } = require('../config/env')

const router = express.Router()

/**
 * @openapi
 * /auth:
 *   post:
 *     summary: Авторизация или регистрация пользователя
 *     tags: [Auth]
 *     security: [] # Отключаем требование токена для этого роута
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 example: player1
 *     responses:
 *       200:
 *         description: Успех, возвращает JWT токен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 */
router.post('/auth', asyncHandler(async (req, res) => {
    const { username } = req.body
    if (!username) return res.status(400).json({ message: 'Username is required' })

    const user = await findOrCreateUser(username)
    const token = jwt.sign(
        { userId: user.id, username: user.username },
        jwtSecret,
        { expiresIn: jwtExpiresIn }
    )
    res.json({ token })
}))

module.exports = router