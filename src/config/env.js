require('dotenv').config()

const required = ['DB_USER', 'DB_HOST', 'DB_NAME', 'DB_PASSWORD', 'DB_PORT', 'JWT_SECRET']
for (const key of required) {
    if (!process.env[key]) {
        console.error(`❌ Missing required env var: ${key}`)
        process.exit(1)
    }
}

module.exports = {
    port: Number(process.env.PORT) || 3000,
    db: {
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: Number(process.env.DB_PORT),
    },
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '100y',
}