const rubFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 0,
  style: "currency",
  currency: "RUB"
});

const compactFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 1,
  notation: "compact"
});

export function formatMoney(value: number) {
  return rubFormatter.format(value);
}

export function formatCompactMoney(value: number) {
  return `${compactFormatter.format(value)} ₽`;
}

export function formatRange(min: number, max: number, formatter = formatMoney) {
  return `${formatter(min)} - ${formatter(max)}`;
}

export function formatMonths(min: number, max: number) {
  if (min === max) {
    return `${min} мес.`;
  }

  return `${min}-${max} мес.`;
}

export function difficultyLabel(difficulty: string) {
  const labels: Record<string, string> = {
    LOW: "Низкая",
    MEDIUM: "Средняя",
    HIGH: "Высокая"
  };

  return labels[difficulty] ?? difficulty;
}

export function experienceLabel(experience: string) {
  const labels: Record<string, string> = {
    BEGINNER: "Без опыта",
    BASIC: "Есть базовый опыт",
    PRO: "Опытный предприниматель"
  };

  return labels[experience] ?? experience;
}
