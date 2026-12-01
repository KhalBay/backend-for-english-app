const express = require('express')
const asyncHandler = require('../utils/asyncHandler')
const { authenticateToken } = require('../middlewares/auth')
const { listScores, upsertScore } = require('../services/scores')

const router = express.Router()
router.use(authenticateToken) // всё ниже требует токен

/**
 * @openapi
 * /scores:
 *   get:
 *     summary: Получить список рекордов
 *     tags: [Scores]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: game
 *         schema:
 *           type: string
 *         description: Название игры (если не указано, вернет все)
 *     responses:
 *       200:
 *         description: Успешно
 */
router.get('/scores', asyncHandler(async (req, res) => {
    const rows = await listScores({ game: req.query.game })

    if (req.query.game) {
        return res.json(rows.map(row => ({
            agent: row.agent,
            time: row.time,
            mistakes: row.mistakes,
            wordSet: row.wordset,
        })))
    }

    const grouped = {}
    for (const row of rows) {
        ;(grouped[row.game_name] ??= []).push({
            agent: row.agent,
            time: row.time,
            mistakes: row.mistakes,
            wordSet: row.wordset,
        })
    }
    res.json(grouped)
}))

/**
 * @openapi
 * /scores:
 *   post:
 *     summary: Добавить или обновить рекорд
 *     tags: [Scores]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               game:
 *                 type: string
 *               time:
 *                 type: integer
 *               mistakes:
 *                 type: integer
 *               agent:
 *                 type: string
 *               wordSet:
 *                 type: string
 *     responses:
 *       200:
 *         description: Успешно
 */
router.post('/scores', asyncHandler(async (req, res) => {
    const { game, time, mistakes, agent, wordSet } = req.body
    // ВАЖНО: раньше было `??` — это неверно (проверяет только последнее).
    // Правильнее проверить каждое поле:
    if ([game, time, mistakes, agent, wordSet].some(v => v === undefined || v === null)) {
        return res.status(400).json({ message: 'game, time, mistakes, agent, wordSet are required' })
    }

    const result = await upsertScore({ game, agent, time, mistakes, wordSet })

    if (result.created) return res.json({ message: 'Рекорд добавлен', record: result.record })
    if (result.updated) return res.json({ message: 'Рекорд обновлен', record: result.record })
    return res.json({ message: 'Рекорд не побит', record: result.record })
}))

module.exports = router