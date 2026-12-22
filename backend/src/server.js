import express from 'express';
import cors from 'cors';
import { pool } from './config/db.js';
import { api } from './routes/users.routes.js';

const app = express();
const port = Number(process.env.PORT ?? 5000);

app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'] }));
app.use(express.json());
app.use('/api', api);
app.use((req, res) => res.status(404).json({ message: 'Маршрут не найден.' }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === '23505') {
    return res.status(409).json({ message: 'Этот email уже используется.' });
  }
  if (error.code === '23503') {
    return res.status(400).json({ message: 'Выбранный отдел не существует.' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Не удалось прочитать JSON.' });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: 'Внутренняя ошибка сервера.' });
});

try {
  await pool.query('SELECT 1');
  console.log('PostgreSQL: соединение установлено.');
  app.listen(port, '127.0.0.1', () => console.log(`API: http://127.0.0.1:${port}/api/users`))
    .on('error', async (error) => {
      console.error('Не удалось запустить API:', error.message);
      await pool.end();
      process.exitCode = 1;
    });
} catch (error) {
  console.error('Не удалось подключиться к PostgreSQL:', error.message);
  await pool.end();
  process.exitCode = 1;
}
