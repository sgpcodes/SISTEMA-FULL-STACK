import { Router } from 'express';
import { pool } from '../config/db';
import { auth, adminOnly } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = Router();

// Pedidos do próprio usuário logado
router.get('/mine', auth, async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user!.id]
    );
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Todos os pedidos (admin)
router.get('/', auth, adminOnly, async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, async (req: AuthRequest, res) => {
  const { items, total } = req.body;
  if (!items || !items.length) {
    res.status(400).json({ error: 'Carrinho vazio' });
    return;
  }
  try {
    const userResult = await pool.query('SELECT name FROM users WHERE id = $1', [req.user!.id]);
    const result = await pool.query(
      `INSERT INTO orders (user_id, user_name, items, total) VALUES ($1, $2, $3, $4) RETURNING *`,
      [req.user!.id, userResult.rows[0]?.name, JSON.stringify(items), total]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
