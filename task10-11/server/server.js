const express = require('express');
const cors = require('cors');
require('./db'); // создаёт таблицы при старте

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use('/categories', require('./routes/categories'));
app.use('/transactions', require('./routes/transactions'));

// Неизвестный маршрут
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

// Ошибки middleware (например, битый JSON в теле запроса)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});