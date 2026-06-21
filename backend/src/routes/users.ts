import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db';
import { auth, adminOnly } from '../middleware/auth';
import { AuthRequest } from '../types';

const router = Router();

router.get('/', auth, adminOnly, async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, active, created_at, updated_at FROM users ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, adminOnly, async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    return;
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, active, created_at',
      [name, email, hash, role || 'USER']
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(400).json({ error: 'Email já cadastrado' });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

router.put('/:id', auth, async (req: AuthRequest, res) => {
  const targetId = parseInt(req.params.id);
  const isAdmin = req.user!.role === 'ADMIN';
  const isSelf  = req.user!.id === targetId;

  if (!isAdmin && !isSelf) {
    res.status(403).json({ error: 'Acesso negado' });
    return;
  }

  const { name, email, password, role, active } = req.body;
  try {
    const fields: string[] = [];
    const values: any[]    = [];
    let i = 1;

    if (name)                            { fields.push(`name = $${i++}`);     values.push(name); }
    if (email)                           { fields.push(`email = $${i++}`);    values.push(email); }
    if (password)                        { fields.push(`password = $${i++}`); values.push(await bcrypt.hash(password, 10)); }
    if (role   !== undefined && isAdmin) { fields.push(`role = $${i++}`);     values.push(role); }
    if (active !== undefined && isAdmin) { fields.push(`active = $${i++}`);   values.push(active); }
    fields.push('updated_at = CURRENT_TIMESTAMP');

    if (fields.length === 1) {
      res.status(400).json({ error: 'Nenhum campo para atualizar' });
      return;
    }

    values.push(targetId);
    const result = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${i} RETURNING id, name, email, role, active, updated_at`,
      values
    );
    if (!result.rows[0]) { res.status(404).json({ error: 'Usuário não encontrado' }); return; }
    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', auth, adminOnly, async (req: AuthRequest, res) => {
  const targetId = parseInt(req.params.id);
  if (req.user!.id === targetId) {
    res.status(400).json({ error: 'Não é possível excluir o próprio usuário' });
    return;
  }
  try {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [targetId]);
    if (!result.rows[0]) { res.status(404).json({ error: 'Usuário não encontrado' }); return; }
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
