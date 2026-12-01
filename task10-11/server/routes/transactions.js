const express = require('express');
const db = require('../db');

const router = express.Router();

const SELECT_BASE = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

function getById(id) {
  return db.prepare(SELECT_BASE + ' WHERE t.id = ?').get(id);
}

// Возвращает текст ошибки или null, если всё в порядке
function validate(body) {
  if (!Number.isFinite(body.amount) || body.amount <= 0) {
    return 'amount должен быть числом больше 0';
  }
  if (typeof body.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)
      || Number.isNaN(Date.parse(body.date))) {
    return 'date должна быть в формате YYYY-MM-DD';
  }
  if (body.comment !== undefined && body.comment !== null && typeof body.comment !== 'string') {
    return 'comment должен быть строкой';
  }
  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(body.category_id);
  if (!category) {
    return 'Категория с таким category_id не существует';
  }
  return null;
}

router.get('/', (req, res) => {
  try {
    const { category_id, type, from, to } = req.query;
    const where = [];
    const params = [];

    if (category_id) {
      where.push('t.category_id = ?');
      params.push(category_id);
    }
    if (type) {
      if (type !== 'income' && type !== 'expense') {
        return res.status(400).json({ error: "type должен быть 'income' или 'expense'" });
      }
      where.push('c.type = ?');
      params.push(type);
    }
    if (from) {
      where.push('t.date >= ?');
      params.push(from);
    }
    if (to) {
      where.push('t.date <= ?');
      params.push(to);
    }

    const sql = SELECT_BASE
      + (where.length ? ' WHERE ' + where.join(' AND ') : '')
      + ' ORDER BY t.date DESC, t.id DESC';

    res.json(db.prepare(sql).all(...params));
  } catch (err) {
    res.status(500).json({ error: 'Не удалось получить операции: ' + err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const body = req.body || {};
    const error = validate(body);
    if (error) {
      return res.status(400).json({ error });
    }

    const result = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(body.amount, body.category_id, body.date, body.comment ?? null);

    res.status(201).json(getById(result.lastInsertRowid));
  } catch (err) {
    res.status(500).json({ error: 'Не удалось создать операцию: ' + err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!getById(id)) {
      return res.status(404).json({ error: 'Операция не найдена' });
    }

    const body = req.body || {};
    const error = validate(body);
    if (error) {
      return res.status(400).json({ error });
    }

    db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(body.amount, body.category_id, body.date, body.comment ?? null, id);

    res.json(getById(id));
  } catch (err) {
    res.status(500).json({ error: 'Не удалось обновить операцию: ' + err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Операция не найдена' });
    }
    res.json({ message: 'Операция удалена' });
  } catch (err) {
    res.status(500).json({ error: 'Не удалось удалить операцию: ' + err.message });
  }
});

module.exports = router;