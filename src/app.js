const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/auth')
const scoresRoutes = require('./routes/scores')
const systemRoutes = require('./routes/system')

const swaggerUi = require('swagger-ui-express')
const swaggerSpec = require('./config/swagger')

const app = express()

app.use(cors())
app.use(express.json())

// 1. Сначала подключаем Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCssUrl: '/english/swagger-ui/swagger-ui.css',
    customJs: [
        '/english/swagger-ui/swagger-ui-bundle.js',
        '/english/swagger-ui/swagger-ui-standalone-preset.js'
    ]
}));
// 2. Потом ваши роуты
app.use(authRoutes)
app.use(scoresRoutes)
app.use(systemRoutes)

// 404
app.use((req, res) => res.status(404).json({ message: 'Not found' }))

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
    console.error(err)
    res.status(err.status || 500).json({ message: err.message || 'Server error' })
})

module.exports = app