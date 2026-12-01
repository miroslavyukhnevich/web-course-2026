const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM categories ORDER BY id').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось получить категории: ' + err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const type = body.type;

    if (!name) {
      return res.status(400).json({ error: 'name обязателен' });
    }
    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({ error: "type должен быть 'income' или 'expense'" });
    }

    const result = db
      .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
      .run(name, type);
    res.status(201).json({ id: Number(result.lastInsertRowid), name, type });
  } catch (err) {
    res.status(500).json({ error: 'Не удалось создать категорию: ' + err.message });
  }
});

module.exports = router;