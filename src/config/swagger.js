const swaggerJsdoc = require('swagger-jsdoc')
const { port } = require('./env')

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Game Scores API',
            version: '1.0.0',
            description: 'API для авторизации и рекордов игр',
        },
        // Добавляем оба сервера
        servers: [
            {
                url: '/english', // Для работы через Nginx в продакшене
                description: 'Production (через Nginx)',
            },
            {
                url: `http://localhost:${port}`, // Для локальной разработки
                description: 'Local development',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
            },
        },
        security: [{ bearerAuth: [] }],
    },
    apis: ['./src/routes/*.js'],
}

module.exports = swaggerJsdoc(options)