import { Router } from 'express';
import { pool } from '../config/db';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM items ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM items WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) { res.status(404).json({ error: 'Item não encontrado' }); return; }
    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  const { name, description, category, price, quantity, status } = req.body;
  if (!name) { res.status(400).json({ error: 'Nome é obrigatório' }); return; }
  try {
    const result = await pool.query(
      `INSERT INTO items (name, description, category, price, quantity, status)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, description || null, category || null, price || 0, quantity || 0, status || 'ATIVO']
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  const { name, description, category, price, quantity, status } = req.body;
  try {
    const result = await pool.query(
      `UPDATE items
       SET name=$1, description=$2, category=$3, price=$4, quantity=$5, status=$6, updated_at=CURRENT_TIMESTAMP
       WHERE id=$7 RETURNING *`,
      [name, description || null, category || null, price ?? 0, quantity ?? 0, status || 'ATIVO', req.params.id]
    );
    if (!result.rows[0]) { res.status(404).json({ error: 'Item não encontrado' }); return; }
    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM items WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rows[0]) { res.status(404).json({ error: 'Item não encontrado' }); return; }
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
