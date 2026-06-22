import type { BusinessIdea } from "@/data/business-ideas";

export type ProductExpense = {
  name: string;
  amountMin: number;
  amountMax: number;
};

export type FinancialModelRow = {
  metric: string;
  value: string;
  note: string;
};

export type BusinessDigitalProduct = {
  title: string;
  subtitle: string;
  pdfBusinessPlan: string[];
  financialModel: FinancialModelRow[];
  launchChecklist: string[];
  firstActions: string[];
  expenses: ProductExpense[];
};

export const demoPdfSlugs = [
  "ozon-pvz",
  "wildberries-pvz",
  "car-wash",
  "gym",
  "coffee-to-go",
  "marketplace-resale",
  "cleaning-service",
  "english-online-school",
  "microgreens-farm",
  "online-community"
];

export function isDemoPdfSlug(slug: string) {
  return demoPdfSlugs.includes(slug);
}

export function buildDigitalProduct(idea: BusinessIdea): BusinessDigitalProduct {
  const investment = Math.round((idea.investmentMin + idea.investmentMax) / 2);
  const profit = Math.round((idea.profitMonthlyMin + idea.profitMonthlyMax) / 2);
  const payback = Math.max(1, Math.ceil(investment / Math.max(profit, 1)));
  const marketingBudget = Math.round(investment * 0.14);
  const reserve = Math.round(investment * 0.12);
  const setup = Math.round(investment * (idea.online ? 0.2 : 0.38));
  const workingCapital = Math.max(0, investment - marketingBudget - reserve - setup);

  return {
    title: `PDF бизнес-план: ${idea.title}`,
    subtitle: `${idea.category}. Инвестиции: ${idea.investmentMin}-${idea.investmentMax}. Окупаемость: ${idea.paybackMonthsMin}-${idea.paybackMonthsMax} мес.`,
    pdfBusinessPlan: [
      `Идея: ${idea.title}. ${idea.description}`,
      `Целевая аудитория: первые клиенты в категории "${idea.category}", которым важно быстро получить понятный результат без сложного входа.`,
      `Позиционирование: стартовать с минимальной версии продукта, проверить спрос и постепенно расширять ассортимент, сервис или канал продаж.`,
      `Канал продаж: ${idea.online ? "поиск, маркетплейсы, Telegram, контент, партнерства и лид-форма" : "локальная точка, городские сообщества, партнерства, карты, отзывы и прямые продажи"}.`,
      `Операционная модель: начать с простого учета заявок, фиксировать стоимость лида, конверсию в оплату, повторные покупки и фактическую маржу.`,
      `План масштабирования: после первых продаж увеличить рабочий канал, добавить повторные продажи и подготовить стандарт выполнения заказов.`
    ],
    financialModel: [
      { metric: "Средние инвестиции", value: `${investment}`, note: "Ориентир между минимальным и максимальным бюджетом." },
      { metric: "Средняя прибыль в месяц", value: `${profit}`, note: "Оценка до налогов, кредитов и индивидуальных расходов." },
      { metric: "Окупаемость", value: `${payback} мес.`, note: "Расчет: инвестиции / средняя месячная прибыль." },
      { metric: "Маркетинг", value: `${marketingBudget}`, note: "Тест спроса, объявления, контент, оформление оффера." },
      { metric: "Запуск и оборудование", value: `${setup}`, note: "Минимальный набор для старта без избыточных закупок." },
      { metric: "Оборотный капитал", value: `${workingCapital}`, note: "Запас, материалы, подрядчики, логистика и первые ошибки." },
      { metric: "Резерв", value: `${reserve}`, note: "Подушка на задержки, возвраты, брак и доработки." }
    ],
    expenses: [
      { name: "Маркетинг и проверка спроса", amountMin: Math.round(marketingBudget * 0.55), amountMax: marketingBudget },
      { name: "Запуск, оборудование, инструменты", amountMin: Math.round(setup * 0.55), amountMax: setup },
      { name: "Оборотный капитал", amountMin: Math.round(workingCapital * 0.5), amountMax: workingCapital },
      { name: "Резерв", amountMin: Math.round(reserve * 0.5), amountMax: reserve }
    ],
    launchChecklist: [
      "Сформулировать оффер для первого сегмента клиентов",
      "Проверить 10-20 конкурентов и их цены",
      "Посчитать себестоимость одной продажи",
      "Собрать список первых 50 потенциальных клиентов",
      "Запустить тестовый канал привлечения",
      "Настроить таблицу заявок и расходов",
      "Провести первые продажи или предзаказы",
      "Собрать отзывы и причины отказов",
      "Пересчитать цену и маржу после первых сделок",
      "Оставить только рабочие расходы",
      "Подготовить повторное предложение клиентам",
      "Принять решение о масштабировании"
    ],
    firstActions: [
      "День 1: описать клиента, проблему, оффер и минимальный результат запуска",
      "День 2: собрать 15 конкурентов и выписать цены, отзывы, слабые места",
      "День 3: посчитать стартовый бюджет и стоп-лимит теста",
      "День 4: подготовить короткую страницу, карточку или объявление",
      "День 5: отправить предложение первым потенциальным клиентам",
      "День 6: обработать вопросы, возражения и заявки",
      "День 7: улучшить оффер и повторить тест"
    ]
  };
}
