const express = require('express');
const db = require('./db');
const router = express.Router();

function isValidPriority(p) { return ['low','medium','high'].includes(p); }
function isValidStatus(s) { return ['open','in-progress','done'].includes(s); }
function isoString(s) { return (new Date(s)).toISOString(); }

router.post('/', async (req, res) => {
  const { title, description = '', priority = 'medium', dueDate, estimatedMinutes = 60 } = req.body;
  if (!title || !dueDate) {
    return res.status(400).json({ error: 'Missing required fields: title, dueDate' });
  }
  if (!isValidPriority(priority)) return res.status(400).json({ error: 'Invalid priority' });

  try {
    const createdAt = new Date().toISOString();
    const info = await db.runAsync(
      `INSERT INTO tasks (title, description, priority, status, due_date, created_at, estimated_minutes)
       VALUES (?, ?, ?, 'open', ?, ?, ?)`,
      [title, description, priority, isoString(dueDate), createdAt, Number(estimatedMinutes)]
    );
    const task = await db.getAsync('SELECT * FROM tasks WHERE id = ?', [info.lastID]);
    return res.status(201).json(task);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'DB error' });
  }
});

router.get('/', async (req, res) => {
  const { status, priority, dueBefore, search, sort = 'due_date', order = 'asc' } = req.query;

  const allowedSort = ['due_date', 'created_at', 'priority'];
  const allowedOrder = ['asc','desc'];
  const sortKey = allowedSort.includes(sort) ? sort : 'due_date';
  const orderKey = allowedOrder.includes(order.toLowerCase()) ? order.toUpperCase() : 'ASC';

  const clauses = [];
  const params = [];

  if (status && isValidStatus(status)) {
    clauses.push('status = ?');
    params.push(status);
  }
  if (priority && isValidPriority(priority)) {
    clauses.push('priority = ?');
    params.push(priority);
  }
  if (dueBefore) {
    clauses.push('due_date <= ?');
    try { params.push(isoString(dueBefore)); } catch (e) { params.push(dueBefore); }
  }
  if (search) {
    clauses.push('(title LIKE ? OR description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const sql = `SELECT * FROM tasks ${where} ORDER BY ${sortKey} ${orderKey} LIMIT 1000;`;
  
  try {
    const rows = await db.allAsync(sql, params);
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'DB error' });
  }
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
  
  try {
    const task = await db.getAsync('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!task) return res.status(404).json({ error: 'Not found' });
    return res.json(task);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'DB error' });
  }
});

router.patch('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });

  const allowed = ['title','description','priority','status','dueDate','estimatedMinutes'];
  const updates = [];
  const params = [];

  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(req.body, key)) {
      if (key === 'priority' && !isValidPriority(req.body[key])) return res.status(400).json({ error: 'Invalid priority' });
      if (key === 'status' && !isValidStatus(req.body[key])) return res.status(400).json({ error: 'Invalid status' });
      if (key === 'dueDate') {
        updates.push('due_date = ?');
        params.push(isoString(req.body[key]));
      } else if (key === 'estimatedMinutes') {
        updates.push('estimated_minutes = ?');
        params.push(Number(req.body[key]));
      } else {
        updates.push(`${key} = ?`);
        params.push(req.body[key]);
      }
    }
  }

  if (!updates.length) return res.status(400).json({ error: 'No valid fields provided to update' });

  try {
    const sql = `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`;
    params.push(id);
    const info = await db.runAsync(sql, params);
    if (info.changes === 0) return res.status(404).json({ error: 'Not found' });
    const updated = await db.getAsync('SELECT * FROM tasks WHERE id = ?', [id]);
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'DB error' });
  }
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });
  
  try {
    const info = await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
    if (info.changes === 0) return res.status(404).json({ error: 'Not found' });
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'DB error' });
  }
});

module.exports = router;
