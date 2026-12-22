BEGIN;

CREATE TABLE departments (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE CHECK (btrim(name) <> '')
);

CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL CHECK (btrim(name) <> ''),
    email VARCHAR(255) NOT NULL UNIQUE CHECK (btrim(email) <> ''),
    phone VARCHAR(30),
    age INTEGER CHECK (age BETWEEN 0 AND 130),
    image TEXT,
    status BOOLEAN NOT NULL DEFAULT true,
    department_id INTEGER REFERENCES departments(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX users_department_id_idx ON users(department_id);

INSERT INTO departments (name) VALUES ('Engineering'), ('Design'), ('Operations');

INSERT INTO users (name, email, phone, age, status, department_id) VALUES
    ('Anna Volkova', 'anna@example.com', '+7 900 000 00 01', 28, true, 1),
    ('Timur Karimov', 'timur@example.com', '+7 900 000 00 02', 31, true, 2),
    ('Maria Orlova', 'maria@example.com', '+7 900 000 00 03', 26, false, 3),
    ('Pavel Sokolov', 'pavel@example.com', '+7 900 000 00 04', 34, true, 1),
    ('Elena Kim', 'elena@example.com', '+7 900 000 00 05', 29, true, 2),
    ('Rustam Aliyev', 'rustam@example.com', '+7 900 000 00 06', 30, false, 3),
    ('Daria Morozova', 'daria@example.com', '+7 900 000 00 07', 25, true, 1),
    ('Ivan Petrov', 'ivan@example.com', '+7 900 000 00 08', 32, true, 2),
    ('Nina Belova', 'nina@example.com', '+7 900 000 00 09', 27, false, 3),
    ('Oleg Smirnov', 'oleg@example.com', '+7 900 000 00 10', 36, true, 1);

COMMIT;
