import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { runMigrations } from './migrations';
import authRoutes  from './routes/auth';
import userRoutes  from './routes/users';
import itemRoutes  from './routes/items';
import orderRoutes from './routes/orders';
import statsRoutes from './routes/stats';

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth',   authRoutes);
app.use('/api/users',  userRoutes);
app.use('/api/items',  itemRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/stats',  statsRoutes);

runMigrations()
  .then(() => app.listen(PORT, () => console.log(`Backend rodando na porta ${PORT}`)))
  .catch((err) => {
    console.error('Erro nas migrations:', err);
    app.listen(PORT, () => console.log(`Backend rodando na porta ${PORT} (sem migrations)`));
  });
