export function badRequest(message) {
  throw Object.assign(new Error(message), { status: 400 });
}

export function integer(value, label, min = 1, max = 2147483647) {
  const number = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  if (!Number.isInteger(number) || number < min || number > max) {
    badRequest(`${label}: допустимо целое число от ${min} до ${max}.`);
  }
  return number;
}

export function readStatus(value) {
  if (typeof value !== 'boolean') badRequest('Статус должен быть true или false.');
  return value;
}

function readText(value, label, max, required = false) {
  if (value == null && !required) return null;
  if (typeof value !== 'string') badRequest(`${label}: ожидается текст.`);
  const trimmed = value.trim();
  if (trimmed.length > max || (required && !trimmed)) {
    badRequest(`${label}: проверьте длину поля (до ${max} символов).`);
  }
  return trimmed || null;
}

function readImage(value) {
  const image = readText(value, 'Фото', 2048);
  if (image && !URL.canParse(image)) badRequest('Укажите полный URL фотографии.');
  if (image && !['https:', 'http:'].includes(new URL(image).protocol)) {
    badRequest('Фото должно использовать HTTP или HTTPS.');
  }
  return image;
}

const fields = {
  name: (value) => readText(value, 'Имя', 100, true),
  email: (value) => {
    const email = readText(value, 'Email', 255, true).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) badRequest('Укажите корректный email.');
    return email;
  },
  phone: (value) => readText(value, 'Телефон', 30),
  age: (value) => value == null ? null : integer(value, 'Возраст', 0, 130),
  image: readImage,
  status: readStatus,
  department_id: (value) => value == null ? null : integer(value, 'Отдел'),
};

export function readUser(body, create = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) badRequest('Ожидается объект JSON.');
  if (create && (!Object.hasOwn(body, 'name') || !Object.hasOwn(body, 'email'))) {
    badRequest('Имя и email обязательны.');
  }
  const entries = Object.entries(body);
  if (!entries.length) badRequest('Передайте хотя бы одно поле.');
  return entries.map(([field, value]) => {
    if (!Object.hasOwn(fields, field)) badRequest(`Неизвестное поле: ${field}.`);
    return [field, fields[field](value)];
  });
}
