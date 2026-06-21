import { Router } from 'express';
import { pool } from '../config/db';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, async (_req, res) => {
  try {
    const [users, items, activeItems, orders] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users'),
      pool.query('SELECT COUNT(*) FROM items'),
      pool.query("SELECT COUNT(*) FROM items WHERE status = 'ATIVO'"),
      pool.query('SELECT COUNT(*) FROM orders'),
    ]);
    res.json({
      totalUsers:  parseInt(users.rows[0].count),
      totalItems:  parseInt(items.rows[0].count),
      activeItems: parseInt(activeItems.rows[0].count),
      totalOrders: parseInt(orders.rows[0].count),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
