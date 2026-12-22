# PostgreSQL CRUD

Учебный проект для работы с PostgreSQL 17, SQL и отношением «один ко многим». Next.js отправляет HTTP-запросы в Express, а Express выполняет SQL через `pg.Pool`.

## Первый запуск

Установи [Docker Desktop для Windows](https://docs.docker.com/desktop/setup/install/windows-install/) и включи движок WSL 2. Для WSL 2 нужна аппаратная виртуализация. Если Windows попросит перезагрузку, перезагрузи компьютер и открой Docker Desktop.

Проверь Docker в Git Bash.

```bash
docker --version
docker compose version
docker info
docker run --rm hello-world
```

В Git Bash из корня проекта проверь, что есть `backend/.env`. Если файла нет, скопируй `backend/.env.example` и задай свой локальный пароль в `DB_PASSWORD`. Если файл уже есть, используй сохранённый пароль. Docker Compose читает тот же файл, что и backend.

```bash
docker compose --env-file backend/.env up -d --wait
docker compose --env-file backend/.env ps
```

Compose описывает контейнер, сеть, том и проверку готовности в одном файле. PostgreSQL слушает на `127.0.0.1:5433` компьютера и на порту `5432` внутри контейнера. Именованный том сохраняет данные при перезапуске. Скрипт `database/init.sql` выполняется только при первом запуске с пустым томом.

## Backend и frontend

Открой два окна Git Bash в корне проекта. В первом запусти API.

```bash
cd backend
npm ci
npm run dev
```

Во втором запусти интерфейс.

```bash
cd frontend
npm ci
npm run dev
```

- Интерфейс доступен по адресу [http://127.0.0.1:3000](http://127.0.0.1:3000).
- Список пользователей доступен через API по адресу [http://127.0.0.1:5000/api/users](http://127.0.0.1:5000/api/users).
- Production build проверяется командой `npm run build` из `frontend`.

После перезагрузки открой Docker Desktop, выполни команду Compose из корня и снова запусти оба `npm run dev`. `npm ci` нужен при первом запуске или после изменения зависимостей.

## psql

```bash
docker exec -it postgres-crud psql -U crud_admin -d crud_db
```

Внутри psql выполни команды по очереди. Обратная косая начинает команду psql, а точка с запятой завершает SQL-запрос.

```sql
\l
\dt
\d users
\d departments

SELECT * FROM users ORDER BY id;
SELECT * FROM departments ORDER BY id;

SELECT users.name, departments.name AS department
FROM users
LEFT JOIN departments ON departments.id = users.department_id
ORDER BY users.id;

\q
```

## pgAdmin

Открой установленный pgAdmin 4 или [скачай его](https://www.pgadmin.org/download/). Выбери **Register → Server**. На вкладке **General** введи любое имя подключения, например `PostgreSQL CRUD`. На вкладке **Connection** укажи:

| Поле | Значение |
|---|---|
| Host | `127.0.0.1` |
| Port | `5433` |
| Maintenance database | `crud_db` |
| Username | `crud_admin` |
| Password | значение `DB_PASSWORD` из `backend/.env` |

Открой **Databases → crud_db → Schemas → public → Tables**. Через **Query Tool** можно выполнить запросы `SELECT` из раздела psql.

## Схема

Сначала определены таблицы и ограничения, затем написан API. В `departments` хранятся отделы, в `users` — пользователи. Первичный ключ (`PRIMARY KEY`) однозначно определяет строку. PostgreSQL генерирует `id` благодаря `IDENTITY`. Внешний ключ (`FOREIGN KEY`) проверяет, что указанный `department_id` есть в `departments`. Несколько пользователей могут ссылаться на один отдел. Если отдел не выбран, поле равно `NULL`.

`VARCHAR` ограничивает длину строки, `TEXT` хранит URL фотографии, `INTEGER` хранит возраст и идентификаторы, `BOOLEAN` хранит статус, `TIMESTAMPTZ` хранит момент создания. Ограничения `NOT NULL`, `UNIQUE` и `CHECK` защищают данные независимо от формы. При инициализации добавляются три отдела и десять пользователей. У тестовых пользователей фото не задано, поэтому видны инициалы. Ссылка на фото добавляется через форму.

## API и SQL

Контроллер передаёт в `pool.query(sql, values)` текст запроса и массив значений. PostgreSQL связывает значения с параметрами `$1`, `$2` и так далее. Имена колонок для записи выбираются из фиксированного списка полей. `JOIN` добавляет название отдела, `WHERE` применяет фильтры, `ORDER BY id` задаёт порядок, а `LIMIT` и `OFFSET` выбирают страницу. `RETURNING` возвращает данные изменённой строки.

| Метод | Путь | Действие |
|---|---|---|
| GET | `/api/users` | Список с параметрами `search`, `status`, `department_id`, `page`, `limit` |
| GET | `/api/users/:id` | Данные пользователя |
| POST | `/api/users` | Добавление, обязательны `name` и `email` |
| PATCH | `/api/users/:id` | Изменение переданных полей |
| DELETE | `/api/users/:id` | Удаление |
| PATCH | `/api/users/:id/status` | Установка статуса через JSON `{"status": false}` |
| GET | `/api/departments` | Список отделов |

```bash
curl "http://127.0.0.1:5000/api/users?status=true&page=1&limit=5"
```

Успешные запросы возвращают 200 или 201. API возвращает 400 для некорректных данных, 404 для отсутствующего пользователя, 409 при повторном email и 500 при внутренней ошибке.
