import type { BusinessIdea } from "@/data/business-ideas";

export type LaunchPlan = {
  source: "ai" | "fallback";
  summary: string;
  days: Array<{
    day: number;
    title: string;
    actions: string[];
  }>;
  expenses: Array<{
    name: string;
    amountMin: number;
    amountMax: number;
    note: string;
  }>;
  risks: Array<{
    risk: string;
    mitigation: string;
  }>;
  paybackForecast: {
    initialInvestment: number;
    monthlyProfit: number;
    paybackMonths: number;
    assumptions: string[];
  };
  checklist: string[];
};

type OpenAiResponse = {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      text?: string;
    }>;
  }>;
};

const OPENAI_ENDPOINT = "https://api.openai.com/v1/responses";

export async function generateLaunchPlan(idea: BusinessIdea): Promise<LaunchPlan> {
  if (process.env.OPENAI_API_KEY) {
    try {
      const plan = await generateAiPlan(idea);

      if (plan) {
        return plan;
      }
    } catch (error) {
      console.warn(`AI plan fallback for ${idea.slug}:`, error);
    }
  }

  return generateFallbackPlan(idea);
}

async function generateAiPlan(idea: BusinessIdea): Promise<LaunchPlan | null> {
  const response = await fetch(OPENAI_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      temperature: 0.4,
      input: [
        {
          role: "system",
          content:
            "Ты бизнес-консультант для SaaS 'Бизнес по бюджету'. Отвечай только валидным JSON без markdown."
        },
        {
          role: "user",
          content: buildPrompt(idea)
        }
      ]
    }),
    cache: "no-store"
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as OpenAiResponse;
  const raw = data.output_text ?? data.output?.flatMap((item) => item.content ?? []).find((item) => item.text)?.text;

  if (!raw) {
    return null;
  }

  return normalizePlan(JSON.parse(raw), "ai", idea);
}

function buildPrompt(idea: BusinessIdea) {
  return `Сгенерируй план запуска бизнеса на русском языке.

Бизнес:
- Название: ${idea.title}
- Категория: ${idea.category}
- Описание: ${idea.description}
- Инвестиции: ${idea.investmentMin}-${idea.investmentMax} рублей
- Окупаемость: ${idea.paybackMonthsMin}-${idea.paybackMonthsMax} месяцев
- Прибыль: ${idea.profitMonthlyMin}-${idea.profitMonthlyMax} рублей в месяц
- Риски: ${idea.risks}
- Сложность: ${idea.difficulty}
- Минимальный опыт: ${idea.experienceLevel}
- Время: от ${idea.hoursPerWeekMin} часов в неделю

Верни JSON строго в формате:
{
  "summary": "короткое резюме",
  "days": [{"day": 1, "title": "этап", "actions": ["действие 1", "действие 2"]}],
  "expenses": [{"name": "статья", "amountMin": 1000, "amountMax": 5000, "note": "пояснение"}],
  "risks": [{"risk": "риск", "mitigation": "как снизить"}],
  "paybackForecast": {"initialInvestment": 500000, "monthlyProfit": 100000, "paybackMonths": 8, "assumptions": ["допущение"]},
  "checklist": ["пункт"]
}

Требования:
- days должен содержать ровно 30 дней.
- expenses: 6-8 статей.
- risks: 5-7 рисков.
- checklist: 10-14 пунктов.
- Никаких обещаний гарантированной прибыли.`;
}

function normalizePlan(value: LaunchPlan, source: LaunchPlan["source"], idea: BusinessIdea): LaunchPlan {
  const fallback = generateFallbackPlan(idea);

  return {
    source,
    summary: typeof value.summary === "string" ? value.summary : fallback.summary,
    days: Array.isArray(value.days) && value.days.length >= 30 ? value.days.slice(0, 30) : fallback.days,
    expenses: Array.isArray(value.expenses) && value.expenses.length > 0 ? value.expenses : fallback.expenses,
    risks: Array.isArray(value.risks) && value.risks.length > 0 ? value.risks : fallback.risks,
    paybackForecast: value.paybackForecast ?? fallback.paybackForecast,
    checklist: Array.isArray(value.checklist) && value.checklist.length > 0 ? value.checklist : fallback.checklist
  };
}

function generateFallbackPlan(idea: BusinessIdea): LaunchPlan {
  const initialInvestment = Math.round((idea.investmentMin + idea.investmentMax) / 2);
  const monthlyProfit = Math.round((idea.profitMonthlyMin + idea.profitMonthlyMax) / 2);
  const paybackMonths = Math.max(1, Math.ceil(initialInvestment / Math.max(monthlyProfit, 1)));
  const onlineText = idea.online ? "онлайн-каналы и удаленные продажи" : "локальный спрос и точку присутствия";

  return {
    source: "fallback",
    summary: `${idea.title} стоит запускать через короткий 30-дневный спринт: проверить спрос, собрать минимальное предложение, протестировать продажи и только после первых заявок расширять расходы.`,
    days: buildThirtyDays(idea),
    expenses: buildExpenses(idea, initialInvestment),
    risks: buildRisks(idea),
    paybackForecast: {
      initialInvestment,
      monthlyProfit,
      paybackMonths,
      assumptions: [
        `Запуск идет в рамках бюджета ${idea.investmentMin}-${idea.investmentMax} рублей.`,
        `Минимальная операционная загрузка: от ${idea.hoursPerWeekMin} часов в неделю.`,
        `Продажи опираются на ${onlineText}.`,
        "Прогноз не является финансовой гарантией и требует проверки спроса в конкретном городе."
      ]
    },
    checklist: [
      "Определен портрет первого клиента",
      "Собраны 10-15 прямых интервью или заявок",
      "Посчитана юнит-экономика одной продажи",
      "Выбрана стартовая локация или основной онлайн-канал",
      "Подготовлено минимальное предложение",
      "Собраны поставщики и подрядчики",
      "Создана простая CRM-таблица заявок",
      "Запущена первая рекламная кампания",
      "Настроен учет расходов и выручки",
      "Подготовлены скрипты продаж",
      "Собраны отзывы первых клиентов",
      "Принято решение: масштабировать, менять нишу или снижать расходы"
    ]
  };
}

function buildThirtyDays(idea: BusinessIdea) {
  const days = [
    ["Сформулировать гипотезу", ["Описать целевого клиента", "Зафиксировать проблему, которую решает бизнес", "Определить минимальный результат первых 30 дней"]],
    ["Изучить рынок", ["Посмотреть 15 конкурентов", "Выписать цены и форматы предложений", "Найти слабые места в отзывах клиентов"]],
    ["Посчитать экономику", ["Разложить инвестиции на статьи", "Посчитать маржу одной продажи", "Определить точку безубыточности"]],
    ["Проверить спрос", ["Собрать список первых 50 потенциальных клиентов", "Написать 3 варианта оффера", "Запустить ручные сообщения или опрос"]],
    ["Собрать оффер", ["Сформировать пакет услуг или товаров", "Определить стартовую цену", "Подготовить короткое коммерческое предложение"]],
    ["Выбрать канал продаж", ["Выбрать один основной канал", "Подготовить страницу, объявление или карточку", "Определить бюджет теста"]],
    ["Найти поставщиков", ["Запросить условия у 5 поставщиков", "Сравнить сроки, цены и гарантии", "Выбрать 2 резервных варианта"]],
    ["Подготовить учет", ["Создать таблицу заявок", "Создать таблицу расходов", "Определить ежедневные метрики"]],
    ["Запустить первый тест", ["Опубликовать предложение", "Запустить минимальную рекламу", "Собрать первые реакции"]],
    ["Обработать заявки", ["Ответить всем лидам в течение дня", "Зафиксировать причины отказов", "Уточнить частые вопросы"]],
    ["Улучшить предложение", ["Усилить заголовок и выгоды", "Добавить ответы на возражения", "Убрать непонятные условия"]],
    ["Провести вторую волну", ["Повторно запустить канал", "Проверить новую цену", "Собрать заявки по улучшенному офферу"]],
    ["Подготовить операционный процесс", ["Описать путь клиента", "Составить чек-лист обслуживания", "Определить ответственных"]],
    ["Настроить качество", ["Определить стандарты сервиса", "Подготовить шаблоны сообщений", "Собрать форму обратной связи"]],
    ["Сделать первые продажи", ["Довести лиды до оплаты", "Зафиксировать фактическую себестоимость", "Попросить отзыв"]],
    ["Разобрать результаты", ["Посчитать стоимость заявки", "Посчитать конверсию в продажу", "Сравнить факт с планом"]],
    ["Снизить лишние расходы", ["Убрать неработающие каналы", "Пересмотреть закупки", "Оставить только расходы, влияющие на продажи"]],
    ["Усилить доверие", ["Добавить кейсы или фото", "Оформить отзывы", "Подготовить FAQ"]],
    ["Собрать повторные продажи", ["Предложить допродажу", "Настроить напоминания", "Собрать базу клиентов"]],
    ["Проверить юридические вопросы", ["Уточнить требования к деятельности", "Подготовить договоры или оферту", "Проверить налоговый режим"]],
    ["Закрепить поставки", ["Согласовать регулярные условия", "Проверить резервные сроки", "Зафиксировать критичные позиции"]],
    ["Нанять помощь при необходимости", ["Определить задачи для делегирования", "Описать инструкцию", "Проверить кандидата на тестовой задаче"]],
    ["Запустить третий тест", ["Увеличить бюджет только на рабочий канал", "Проверить новый сегмент", "Сравнить качество лидов"]],
    ["Оптимизировать цену", ["Проверить 2 тарифных пакета", "Посчитать прибыль по каждому", "Оставить лучший вариант"]],
    ["Подготовить масштабирование", ["Составить план на 60 дней", "Определить лимиты бюджета", "Выбрать метрики роста"]],
    ["Собрать аналитику", ["Свести все расходы", "Свести выручку и заявки", "Найти узкие места"]],
    ["Упаковать процесс", ["Описать стандарт запуска", "Собрать шаблоны документов", "Сделать инструкцию для повторения"]],
    ["Принять решение", ["Сравнить спрос с целями", "Определить, что менять", "Решить: продолжать, менять формат или остановить тест"]],
    ["Подготовить следующий спринт", ["Выбрать 3 главных задачи", "Назначить бюджет", "Определить ожидаемый результат"]],
    ["Сделать контрольный отчет", ["Зафиксировать выводы", "Составить список рисков", "Обновить прогноз окупаемости"]]
  ];

  return days.map(([title, actions], index) => ({
    day: index + 1,
    title: `${title} для "${idea.title}"`,
    actions: actions as string[]
  }));
}

function buildExpenses(idea: BusinessIdea, initialInvestment: number) {
  const marketing = Math.round(initialInvestment * 0.14);
  const equipment = Math.round(initialInvestment * (idea.online ? 0.12 : 0.34));
  const inventory = Math.round(initialInvestment * (idea.online ? 0.18 : 0.24));
  const rent = Math.round(initialInvestment * (idea.online ? 0.04 : 0.16));
  const team = Math.round(initialInvestment * 0.12);
  const reserve = Math.round(initialInvestment * 0.12);

  return [
    { name: "Маркетинг и тест спроса", amountMin: Math.round(marketing * 0.6), amountMax: marketing, note: "Реклама, объявления, лендинг или карточки предложения." },
    { name: "Оборудование и инструменты", amountMin: Math.round(equipment * 0.55), amountMax: equipment, note: "Минимальный комплект для запуска без избыточных закупок." },
    { name: "Товар, материалы или стартовый запас", amountMin: Math.round(inventory * 0.55), amountMax: inventory, note: "Закупка только под проверенный спрос и первые продажи." },
    { name: "Локация, склад или рабочее место", amountMin: Math.round(rent * 0.5), amountMax: rent, note: idea.online ? "Для онлайн-формата держать эту статью минимальной." : "Депозит, первый месяц и базовая подготовка места." },
    { name: "Команда и подрядчики", amountMin: Math.round(team * 0.5), amountMax: team, note: "Только роли, которые влияют на продажи или качество сервиса." },
    { name: "Резерв", amountMin: Math.round(reserve * 0.5), amountMax: reserve, note: "Подушка на ошибки прогноза, возвраты и срочные расходы." }
  ];
}

function buildRisks(idea: BusinessIdea) {
  return [
    {
      risk: "Спрос окажется ниже ожиданий",
      mitigation: "До крупных расходов собрать заявки, предоплаты или хотя бы подтвержденные намерения от клиентов."
    },
    {
      risk: "Фактическая маржа будет ниже плана",
      mitigation: "Вести учет каждой продажи и пересчитать цену после первых 10-20 сделок."
    },
    {
      risk: idea.risks,
      mitigation: "Проверить этот риск на маленьком тесте и заранее подготовить резервный сценарий."
    },
    {
      risk: "Операционная нагрузка превысит доступное время",
      mitigation: `Не запускать формат, который требует больше ${idea.hoursPerWeekMin} часов в неделю без делегирования.`
    },
    {
      risk: "Зависимость от одного канала продаж",
      mitigation: "После первого рабочего канала подготовить второй источник заявок и базу повторных клиентов."
    }
  ];
}
