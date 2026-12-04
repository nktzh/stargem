const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function checkEmail(value: string): string {
  const v = value.trim();
  if (!v) return "Введите почту.";
  if (!EMAIL_RE.test(v)) return "Проверьте адрес: нужен символ @ и домен, например name@mail.ru.";
  return "";
}
