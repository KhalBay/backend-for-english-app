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
        servers: [{ url: `http://localhost:${port}` }],
        components: {
            securitySchemes: {
                bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
            },
        },
        security: [{ bearerAuth: [] }],
    },
    apis: ['./src/routes/*.js'], // JSDoc-комментарии в роутах
}

module.exports = swaggerJsdoc(options)