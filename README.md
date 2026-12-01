# 🎮 Game Scores API (Backend)

Бэкенд-сервис для игры. Обеспечивает регистрацию/авторизацию пользователей (через JWT) и хранение рекордов (время, ошибки, набор слов).

## 🛠 Стек технологий
* **Node.js** + **Express** — серверная часть
* **PostgreSQL** + **pg** — база данных
* **JSON Web Tokens (JWT)** — авторизация
* **Swagger** — интерактивная документация API

---

## 📂 Структура проекта

Проект разделен на слои, чтобы код было легко поддерживать и расширять. 

```text
├── src/
│   ├── config/
│   │   ├── env.js          # Загрузка и валидация .env переменных
│   │   └── swagger.js      # Настройка Swagger (схемы, серверы)
│   ├── db/
│   │   └── pool.js         # Пул подключений к PostgreSQL
│   ├── middlewares/
│   │   └── auth.js         # Проверка JWT токена (authenticateToken)
│   ├── routes/
│   │   ├── auth.js         # POST /auth
│   │   ├── scores.js       # GET/POST /scores
│   │   └── system.js       # /test, /db, /health
│   ├── services/
│   │   ├── users.js        # Логика работы с пользователями (поиск/создание)
│   │   └── scores.js       # Логика работы с рекордами (чтение/обновление)
│   ├── utils/
│   │   └── asyncHandler.js # Обертка для обработки ошибок в async-роутах
│   └── app.js              # Инициализация Express и подключение роутов
├── index.js                # Точка входа (запуск сервера)
├── .env                    # Секреты (НЕ КОММИТИТЬ В GIT)
├── .env.example            # Пример переменных для настройки
├── package.json
└── README.md
```

**Принцип разделения (Слои):**
1. **Routes** — только принимают HTTP-запрос, валидируют данные и отдают ответ.
2. **Services** — бизнес-логика (запросы к БД). Роуты не должны напрямую писать SQL.
3. **Middlewares** — проверка токенов, логирование и т.д.

---

## 🚀 Как запустить локально

1. Склонируйте репозиторий.
2. Установите зависимости:
   ```bash
   npm install
   ```
3. Создайте файл `.env` в корне и заполните его (ориентируйтесь на `.env.example`):
   ```env
   PORT=3000
   DB_USER=postgres
   DB_PASSWORD=ваш_пароль
   DB_HOST=localhost
   DB_NAME=game_db
   DB_PORT=5432
   JWT_SECRET=super_secret_key
   ```
4. Запустите сервер в режиме разработки (с авто-перезагрузкой):
   ```bash
   npm run dev
   ```
5. Откройте документацию Swagger: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

---

## 🗄 База данных (PostgreSQL)

Проект использует две таблицы.

**`users`**
* `id` (PK, serial)
* `username` (varchar, unique)
* `created_at` (timestamp)

**`scores`**
* `id` (PK, serial)
* `game_name` (varchar) — название игры/режима
* `agent` (varchar) — имя игрока
* `time` (integer) — затраченное время
* `mistakes` (integer) — количество ошибок
* `wordset` (varchar) — набор слов (например, 'easy')
* `created_at` (timestamp)

> ⚠️ **Важно:** В JavaScript мы используем `wordSet` (camelCase), но в базе колонка называется `wordset` (lowercase). В сервисах это уже учтено.

---

## 📖 Как добавить новый эндпоинт (API)

Допустим, мы хотим добавить эндпоинт для получения профиля игрока: `GET /profile`.

### Шаг 1. Создайте сервис (логика БД)
В папке `src/services/` создайте файл или добавьте функцию в существующий. Например, `src/services/users.js`:
```javascript
async function getProfile(username) {
  const { rows } = await pool.query('SELECT id, username, created_at FROM users WHERE username = $1', [username]);
  return rows[0];
}
module.exports = { findOrCreateUser, getProfile };
```

### Шаг 2. Создайте роут
В папке `src/routes/` добавьте в `auth.js` (или создайте новый `profile.js`):
```javascript
router.get('/profile', authenticateToken, asyncHandler(async (req, res) => {
  // req.user берется из JWT токена
  const profile = await getProfile(req.user.username);
  if (!profile) return res.status(404).json({ message: 'User not found' });
  res.json(profile);
}));
```

### Шаг 3. Задокументируйте в Swagger
Напишите JSDoc-комментарий прямо над роутом:
```javascript
/**
 * @openapi
 * /profile:
 *   get:
 *     summary: Получить профиль текущего пользователя
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Успешно
 */
```

### Шаг 4. Проверьте
Перезапустите сервер. Эндпоинт появится в Swagger, и его можно будет протестировать.

---

## 🔒 Правила безопасности
* Никогда не коммитьте файл `.env` в Git.
* Не удаляйте `authenticateToken` из защищенных роутов, иначе любой сможет менять рекорды.
* Эндпоинт `/db` (если он остался) показывает всю базу. В продакшене его нужно либо удалить, либо закрыть проверкой на администратора.
