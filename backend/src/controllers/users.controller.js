import { pool } from '../config/db.js';
import { badRequest, integer, readStatus, readUser } from '../validation.js';

const usersWithDepartment = `
  SELECT users.*, departments.name AS department_name
  FROM users LEFT JOIN departments ON departments.id = users.department_id
`;

export async function listUsers(req, res) {
  const page = integer(req.query.page ?? 1, 'Страница');
  const limit = integer(req.query.limit ?? 5, 'Размер страницы', 1, 100);
  const search = req.query.search ?? '';
  if (typeof search !== 'string' || search.length > 255) badRequest('Некорректный поисковый запрос.');
  const status = req.query.status;
  if (status !== undefined && status !== 'true' && status !== 'false') badRequest('Некорректный статус.');
  const department = req.query.department_id === undefined
    ? null
    : integer(req.query.department_id, 'Отдел');

  const filters = [
    search.trim() ? '%' + search.trim().replace(/[\\%_]/g, '\\$&') + '%' : null,
    status === undefined ? null : status === 'true',
    department,
  ];
  const where = `
    WHERE ($1::text IS NULL OR users.name ILIKE $1 OR users.email ILIKE $1)
      AND ($2::boolean IS NULL OR users.status = $2)
      AND ($3::integer IS NULL OR users.department_id = $3)
  `;
  const { rows } = await pool.query(`
    WITH filtered AS (${usersWithDepartment} ${where}),
    page_rows AS (SELECT * FROM filtered ORDER BY id LIMIT $4 OFFSET $5)
    SELECT (SELECT count(*)::integer FROM filtered) AS total,
      COALESCE(json_agg(page_rows ORDER BY page_rows.id), '[]'::json) AS users
    FROM page_rows
  `, [...filters, limit, (page - 1) * limit]);
  res.json({ ...rows[0], page, limit });
}

function sendUser(res, rows) {
  if (!rows.length) return res.status(404).json({ message: 'Пользователь не найден.' });
  res.json(rows[0]);
}

export async function getUser(req, res) {
  const { rows } = await pool.query(
    usersWithDepartment + ' WHERE users.id = $1', [integer(req.params.id, 'ID')]
  );
  sendUser(res, rows);
}

export async function createUser(req, res) {
  const entries = readUser(req.body, true);
  const columns = entries.map(([field]) => field).join(', ');
  const placeholders = entries.map((_, index) => '$' + (index + 1)).join(', ');
  const { rows } = await pool.query(
    `INSERT INTO users (${columns}) VALUES (${placeholders}) RETURNING *`,
    entries.map(([, value]) => value)
  );
  res.status(201).json(rows[0]);
}

export async function updateUser(req, res) {
  const id = integer(req.params.id, 'ID');
  const entries = readUser(req.body);
  const assignments = entries.map(([field], index) => field + ' = $' + (index + 2)).join(', ');
  const { rows } = await pool.query(
    `UPDATE users SET ${assignments} WHERE id = $1 RETURNING *`,
    [id, ...entries.map(([, value]) => value)]
  );
  sendUser(res, rows);
}

export async function deleteUser(req, res) {
  const { rows } = await pool.query(
    'DELETE FROM users WHERE id = $1 RETURNING id', [integer(req.params.id, 'ID')]
  );
  sendUser(res, rows);
}

export async function updateStatus(req, res) {
  const { rows } = await pool.query(
    'UPDATE users SET status = $2 WHERE id = $1 RETURNING *',
    [integer(req.params.id, 'ID'), readStatus(req.body?.status)]
  );
  sendUser(res, rows);
}

export async function listDepartments(req, res) {
  const { rows } = await pool.query('SELECT id, name FROM departments ORDER BY name');
  res.json(rows);
}
