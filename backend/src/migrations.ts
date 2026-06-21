import bcrypt from 'bcryptjs';
import { pool } from './config/db';

export async function runMigrations() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id         SERIAL PRIMARY KEY,
      name       VARCHAR(255) NOT NULL,
      email      VARCHAR(255) UNIQUE NOT NULL,
      password   VARCHAR(255) NOT NULL,
      role       VARCHAR(50)  NOT NULL DEFAULT 'USER',
      active     BOOLEAN      NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS items (
      id          SERIAL PRIMARY KEY,
      name        VARCHAR(255) NOT NULL,
      description TEXT,
      category    VARCHAR(100),
      price       DECIMAL(10,2) DEFAULT 0,
      quantity    INTEGER       DEFAULT 0,
      status      VARCHAR(50)   NOT NULL DEFAULT 'ATIVO',
      created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id         SERIAL PRIMARY KEY,
      user_id    INTEGER REFERENCES users(id),
      user_name  VARCHAR(255),
      items      JSONB    NOT NULL,
      total      DECIMAL(10,2) NOT NULL,
      status     VARCHAR(50) DEFAULT 'PENDENTE',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed admin
  const adminExists = await pool.query('SELECT id FROM users WHERE email = $1', ['admin@admin.com']);
  if (adminExists.rows.length === 0) {
    const hash = await bcrypt.hash('admin123', 10);
    await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)',
      ['Administrador', 'admin@admin.com', hash, 'ADMIN']
    );
    console.log('Usuário admin criado: admin@admin.com / admin123');
  }

  // Seed cardápio inicial
  const itemsExist = await pool.query('SELECT id FROM items LIMIT 1');
  if (itemsExist.rows.length === 0) {
    await pool.query(`
      INSERT INTO items (name, description, category, price, quantity, status) VALUES
      ('Cheeseburger',  'Hambúrguer com queijo cheddar derretido',      'Lanches',          20.00, 100, 'ATIVO'),
      ('Bacon Burger',  'Hambúrguer com bacon crocante e molho especial','Lanches',          25.00, 100, 'ATIVO'),
      ('Batata Frita',  'Porção de batata frita crocante e temperada',   'Acompanhamentos',  10.00, 100, 'ATIVO'),
      ('Refrigerante',  'Lata 350ml — Coca, Pepsi ou Guaraná',           'Bebidas',           8.00, 100, 'ATIVO')
    `);
    console.log('Cardápio inicial criado.');
  }

  console.log('Migrations aplicadas com sucesso.');
}
