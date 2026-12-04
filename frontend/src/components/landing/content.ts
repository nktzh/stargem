export type Feature = { icon: string; bg: string; title: string; text: string };

export const features: Feature[] = [
  {
    icon: "auto_awesome",
    bg: "/images/landing/1.svg",
    title: "ИИ-агент",
    text: "Пишет и правит код по описанию задачи: исправляет ошибки, добавляет функции, покрывает код тестами.",
  },
  {
    icon: "shopping_bag",
    bg: "/images/landing/2.svg",
    title: "Маркетплейс токенов",
    text: "Токены для работы агента покупаются на встроенной площадке. Баланс и история списаний всегда под рукой.",
  },
  {
    icon: "memory",
    bg: "/images/landing/3.svg",
    title: "Собственная среда агента",
    text: "Агент работает в нашей собственной среде, а не в чужой обёртке. Инструменты, контекст и проверки настроены под Stargem.",
  },
  {
    icon: "hub",
    bg: "/images/landing/4.svg",
    title: "Разные ИИ-лаборатории",
    text: "Модели разных ИИ-лабораторий в одном месте. Вы не зависите от одного поставщика: если модель недоступна, выберите другую.",
  },
];

export type Credit = { name: string; group: string };

export const credits: Credit[] = [
  { name: "Жуков Никита", group: "ПИ2404" },
  { name: "Ефанова Анна", group: "ПИ2404" },
];

export const PAGE_GUTTER = "px-6 sm:px-[clamp(24px,12.5vw,240px)]";
