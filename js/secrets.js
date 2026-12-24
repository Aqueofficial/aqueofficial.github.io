// Секретные имена. Введёшь такое имя или откроешь ссылку с ним,
// и дом покажет сердце, а под ним появится личная фраза.
//
// Имена пиши маленькими буквами. Фраза не переводится: она от меня лично.

const secrets = [
  {
    names: ['лиза', 'liza'],
    message: 'Малыш, я тебя люблю',
  },
];

/** Находит секрет по имени. Если его нет, вернёт undefined. */
export function findSecret(name) {
  const cleanName = name.trim().toLowerCase();
  return secrets.find((secret) => secret.names.includes(cleanName));
}
