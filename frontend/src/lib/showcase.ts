export type ShowcaseModel = {
  id: string;
  name: string;
  lab: string;
  purpose: string;
  price: number;
};

export const showcaseModels: ShowcaseModel[] = [
  { id: "kimi-k3.1-pro", name: "Kimi K3.1 Pro", lab: "Moonshot AI", purpose: "Многошаговые задачи агента и большие изменения", price: 900 },
  { id: "nemotron-3-ultra", name: "Nemotron 3 Ultra", lab: "NVIDIA", purpose: "Сложные задачи и проектирование архитектуры", price: 1200 },
  { id: "mistral-large-4", name: "Mistral Large 4", lab: "Mistral AI", purpose: "Написание кода и рефакторинг", price: 700 },
  { id: "glm-5.3-flash", name: "GLM 5.3 Flash", lab: "Z.ai", purpose: "Быстрые правки и ответы на вопросы", price: 0 },
  { id: "nemotron-3.5-lightning", name: "Nemotron 3.5 Lightning", lab: "NVIDIA", purpose: "Быстрые правки и тесты", price: 0 },
];

export function findShowcaseModel(id: string): ShowcaseModel {
  return showcaseModels.find((m) => m.id === id) ?? showcaseModels[0];
}

export function costOf(model: ShowcaseModel, tokens: number): number {
  return (tokens / 1_000_000) * model.price;
}
