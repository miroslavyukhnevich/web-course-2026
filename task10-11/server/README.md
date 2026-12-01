# Zen-Money: сервер

Express + SQLite (better-sqlite3). Порт: **3001**.

## Установка и запуск

```bash
npm install
npm start
```

Сервер запустится на http://localhost:3001.

## База данных

Файл `database.sqlite` создаётся автоматически при первом запуске в папке `server/`.
Если таблица `categories` пустая, добавляются стартовые категории: «Еда», «Транспорт» (expense) и «Зарплата» (income).
Файл базы не коммитится (он в `.gitignore`). Чтобы начать с чистой базы, удали его и перезапусти сервер.

## API

| Метод  | Роут                | Описание |
|--------|---------------------|----------|
| GET    | /categories         | все категории |
| POST   | /categories         | создать категорию (`name`, `type`) |
| GET    | /transactions       | все операции; фильтры `?category_id=`, `?type=`, `?from=&to=` (SQL `WHERE`) |
| POST   | /transactions       | создать операцию |
| PUT    | /transactions/:id   | обновить операцию |
| DELETE | /transactions/:id   | удалить операцию |

Ошибки возвращаются в виде `{ "error": "..." }`: 400 (невалидные данные), 404 (нет такого id), 500 (ошибка сервера).

## Примеры запросов

## Проверка API в Thunder Client

### GET /categories
![GET](screenshots/get.png)

### POST /transactions
![POST](screenshots/post.png)

### PUT /transactions/:id
![PUT](screenshots/put.png)

### DELETE /transactions/:id
![DELETE](screenshots/delete.png)
