export type ContentBlock = {
  type: "fit" | "usage" | "solution" | "list" | "steps";
  title: string;
  items: string[];
};

export type CalculatorField = {
  name: string;
  inputType: "number" | "select";
  label: string;
  min?: number;
  max?: number;
  defaultValue: number;
  options?: Array<{
    label: string;
    value: number;
  }>;
};

export type CalculatorToolConfig = {
  type: "calculator";
  fields: CalculatorField[];
  formula: string;
  resultText: string;
  resultFormat: "integer" | "decimal" | "money";
};

export type GeneratedMicroProject = {
  slug: string;
  title: string;
  description: string;
  projectType: "calculator";
  category: "calculators";
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  contentBlocks: ContentBlock[];
  monetization: {
    adSlot: boolean;
    affiliate: boolean;
    paidPdf: boolean;
    donation: boolean;
    telegramCta: boolean;
  };
  affiliateLinks: Array<{
    label: string;
    url: string;
    description: string;
  }>;
  pdfProduct: {
    title: string;
    description: string;
    price: number;
    currency: string;
    cta: string;
  };
  faq: Array<{
    question: string;
    answer: string;
  }>;
  relatedItems: string[];
  tool: CalculatorToolConfig;
  toolConfig: CalculatorToolConfig;
};

type CalculatorDefinition = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  useCase: string;
  decisionHint: string;
  tags: string[];
  keywords: string[];
  fields: CalculatorField[];
  formula: string;
  resultText: string;
  resultFormat: "integer" | "decimal" | "money";
  pdfTitle: string;
  pdfDescription: string;
  relatedItems: string[];
};

function numberField(name: string, label: string, min: number, max: number, defaultValue: number): CalculatorField {
  return {
    name,
    inputType: "number",
    label,
    min,
    max,
    defaultValue
  };
}

const calculatorDefinitions: CalculatorDefinition[] = [
  {
    slug: "vat-calculator",
    title: "Калькулятор НДС",
    shortTitle: "НДС",
    description: "Быстрый расчет суммы НДС по базе и ставке для счета, сметы или коммерческого предложения.",
    useCase: "проверка налога в цене и подготовка счета",
    decisionHint: "показывает налоговую часть сделки до отправки документа клиенту",
    tags: ["finance", "tax", "calculator"],
    keywords: ["калькулятор ндс", "расчет ндс", "ндс онлайн"],
    fields: [numberField("amount", "Сумма без НДС", 1, 100000000, 100000), numberField("vatRate", "Ставка НДС, %", 0, 30, 20)],
    formula: "amount * vatRate / 100",
    resultText: "Сумма НДС: {result} руб.",
    resultFormat: "money",
    pdfTitle: "PDF-шаблон расчета НДС",
    pdfDescription: "Мини-таблица для проверки НДС, суммы без налога и итоговой цены.",
    relatedItems: ["small-business-profit-calculator", "margin-calculator", "markup-calculator"]
  },
  {
    slug: "margin-calculator",
    title: "Калькулятор маржи",
    shortTitle: "маржи",
    description: "Расчет маржи по выручке и себестоимости для товара, услуги или небольшого проекта.",
    useCase: "оценка прибыльности продажи до запуска оффера",
    decisionHint: "помогает понять, остается ли достаточная доля прибыли после себестоимости",
    tags: ["finance", "business", "calculator"],
    keywords: ["калькулятор маржи", "маржа онлайн", "расчет маржи"],
    fields: [numberField("revenue", "Выручка", 1, 100000000, 120000), numberField("cost", "Себестоимость", 0, 100000000, 75000)],
    formula: "((revenue - cost) / revenue) * 100",
    resultText: "Маржа: {result}%.",
    resultFormat: "decimal",
    pdfTitle: "PDF-шаблон расчета маржи",
    pdfDescription: "Таблица маржи, себестоимости, цены и сценариев продаж.",
    relatedItems: ["markup-calculator", "vat-calculator", "small-business-profit-calculator"]
  },
  {
    slug: "markup-calculator",
    title: "Калькулятор наценки",
    shortTitle: "наценки",
    description: "Расчет торговой наценки по себестоимости и цене продажи.",
    useCase: "быстрая проверка цены перед публикацией товара",
    decisionHint: "показывает, насколько цена продажи выше себестоимости",
    tags: ["finance", "retail", "calculator"],
    keywords: ["калькулятор наценки", "расчет наценки", "торговая наценка"],
    fields: [numberField("cost", "Себестоимость", 1, 100000000, 700), numberField("price", "Цена продажи", 1, 100000000, 1200)],
    formula: "((price - cost) / cost) * 100",
    resultText: "Наценка: {result}%.",
    resultFormat: "decimal",
    pdfTitle: "PDF-шаблон наценки",
    pdfDescription: "Прайс-лист с наценкой, маржой и минимальной ценой продажи.",
    relatedItems: ["margin-calculator", "vat-calculator", "marketplace-resale-home"]
  },
  {
    slug: "payback-period-calculator",
    title: "Калькулятор окупаемости",
    shortTitle: "окупаемости",
    description: "Расчет срока окупаемости вложений по инвестициям и ожидаемой ежемесячной прибыли.",
    useCase: "оценка запуска малого бизнеса или оборудования",
    decisionHint: "показывает, через сколько месяцев проект вернет стартовые вложения",
    tags: ["finance", "business", "calculator"],
    keywords: ["калькулятор окупаемости", "срок окупаемости", "окупаемость бизнеса"],
    fields: [numberField("investment", "Стартовые вложения", 1, 100000000, 350000), numberField("monthlyProfit", "Прибыль в месяц", 1, 100000000, 55000)],
    formula: "investment / monthlyProfit",
    resultText: "Окупаемость: {result} мес.",
    resultFormat: "decimal",
    pdfTitle: "PDF-модель окупаемости",
    pdfDescription: "Сценарии вложений, прибыли, срока окупаемости и запаса безопасности.",
    relatedItems: ["small-business-profit-calculator", "break-even-point-calculator", "launch-budget-checklist"]
  },
  {
    slug: "rent-cost-calculator",
    title: "Калькулятор аренды",
    shortTitle: "аренды",
    description: "Расчет ежемесячной стоимости аренды по площади, ставке и дополнительным платежам.",
    useCase: "сравнение помещений для точки продаж или офиса",
    decisionHint: "показывает реальную нагрузку аренды на ежемесячный бюджет",
    tags: ["real-estate", "business", "calculator"],
    keywords: ["калькулятор аренды", "расчет аренды", "аренда помещения"],
    fields: [numberField("area", "Площадь, м2", 1, 10000, 45), numberField("rentRate", "Ставка за м2", 1, 100000, 1200), numberField("utilities", "Коммунальные платежи", 0, 1000000, 15000), numberField("maintenance", "Эксплуатационные расходы", 0, 1000000, 8000)],
    formula: "area * rentRate + utilities + maintenance",
    resultText: "Ежемесячная аренда: {result} руб.",
    resultFormat: "money",
    pdfTitle: "PDF-чек-лист аренды",
    pdfDescription: "Таблица сравнения помещений, ставок, коммунальных платежей и рисков.",
    relatedItems: ["break-even-point-calculator", "small-business-profit-calculator", "payback-period-calculator"]
  },
  {
    slug: "employee-salary-cost-calculator",
    title: "Калькулятор стоимости сотрудника",
    shortTitle: "стоимости сотрудника",
    description: "Расчет полной месячной стоимости сотрудника с учетом зарплаты, взносов и бонусов.",
    useCase: "планирование найма в малом бизнесе",
    decisionHint: "помогает оценить реальную нагрузку на фонд оплаты труда",
    tags: ["hr", "finance", "calculator"],
    keywords: ["калькулятор зарплаты сотрудника", "стоимость сотрудника", "фот расчет"],
    fields: [numberField("salary", "Оклад", 1, 10000000, 80000), numberField("contributionRate", "Взносы и налоги, %", 0, 80, 30), numberField("benefits", "Бонусы и компенсации", 0, 1000000, 10000)],
    formula: "salary * (1 + contributionRate / 100) + benefits",
    resultText: "Полная стоимость сотрудника: {result} руб.",
    resultFormat: "money",
    pdfTitle: "PDF-модель найма",
    pdfDescription: "Расчет зарплаты, налогов, бонусов и точки эффективности сотрудника.",
    relatedItems: ["small-business-profit-calculator", "break-even-point-calculator", "client-onboarding-checklist"]
  },
  {
    slug: "break-even-point-calculator",
    title: "Калькулятор точки безубыточности",
    shortTitle: "точки безубыточности",
    description: "Расчет количества продаж, нужного для покрытия постоянных и переменных расходов.",
    useCase: "проверка минимального объема продаж перед запуском",
    decisionHint: "показывает, сколько единиц нужно продать, чтобы выйти в ноль",
    tags: ["finance", "business", "calculator"],
    keywords: ["точка безубыточности", "калькулятор безубыточности", "break even"],
    fields: [numberField("fixedCosts", "Постоянные расходы", 1, 100000000, 180000), numberField("price", "Цена за единицу", 1, 10000000, 2500), numberField("variableCost", "Переменные расходы на единицу", 0, 10000000, 900)],
    formula: "fixedCosts / (price - variableCost)",
    resultText: "Точка безубыточности: {result} продаж.",
    resultFormat: "integer",
    pdfTitle: "PDF-модель безубыточности",
    pdfDescription: "Таблица цены, расходов, объема продаж и запаса прочности.",
    relatedItems: ["small-business-profit-calculator", "payback-period-calculator", "rent-cost-calculator"]
  },
  {
    slug: "fuel-consumption-calculator",
    title: "Калькулятор расхода топлива",
    shortTitle: "расхода топлива",
    description: "Расчет стоимости поездки по расстоянию, расходу топлива и цене за литр.",
    useCase: "оценка поездки, доставки или выезда к клиенту",
    decisionHint: "показывает топливную часть себестоимости маршрута",
    tags: ["auto", "delivery", "calculator"],
    keywords: ["калькулятор расхода топлива", "стоимость поездки", "расход бензина"],
    fields: [numberField("distance", "Расстояние, км", 1, 100000, 120), numberField("consumption", "Расход, л/100 км", 1, 50, 8.5), numberField("fuelPrice", "Цена топлива за литр", 1, 1000, 65)],
    formula: "distance * consumption / 100 * fuelPrice",
    resultText: "Стоимость топлива: {result} руб.",
    resultFormat: "money",
    pdfTitle: "PDF-калькулятор маршрута",
    pdfDescription: "Расчет топлива, пробега, доставки и маржинальности выезда.",
    relatedItems: ["delivery-cost-calculator", "small-business-profit-calculator", "loan-payment-calculator"]
  },
  {
    slug: "delivery-cost-calculator",
    title: "Калькулятор доставки",
    shortTitle: "доставки",
    description: "Расчет стоимости доставки по базовой ставке, расстоянию и весу заказа.",
    useCase: "быстрая оценка доставки для интернет-магазина или локального сервиса",
    decisionHint: "помогает заложить доставку в цену и не потерять маржу",
    tags: ["delivery", "commerce", "calculator"],
    keywords: ["калькулятор доставки", "стоимость доставки", "доставка расчет"],
    fields: [numberField("baseFee", "Базовая ставка", 0, 100000, 300), numberField("distance", "Расстояние, км", 0, 10000, 15), numberField("ratePerKm", "Ставка за км", 0, 10000, 45), numberField("weight", "Вес, кг", 0, 10000, 8), numberField("weightRate", "Ставка за кг", 0, 10000, 20)],
    formula: "baseFee + distance * ratePerKm + weight * weightRate",
    resultText: "Стоимость доставки: {result} руб.",
    resultFormat: "money",
    pdfTitle: "PDF-тариф доставки",
    pdfDescription: "Шаблон тарифа доставки с расстоянием, весом, зонами и маржой.",
    relatedItems: ["fuel-consumption-calculator", "margin-calculator", "marketplace-resale-home"]
  },
  {
    slug: "repair-budget-calculator",
    title: "Калькулятор ремонта",
    shortTitle: "ремонта",
    description: "Расчет бюджета ремонта по площади, ставке работ, материалам и резерву.",
    useCase: "предварительная оценка ремонта квартиры, офиса или торговой точки",
    decisionHint: "показывает ориентир бюджета до общения с подрядчиком",
    tags: ["repair", "construction", "calculator"],
    keywords: ["калькулятор ремонта", "стоимость ремонта", "смета ремонта"],
    fields: [numberField("area", "Площадь, м2", 1, 10000, 55), numberField("workRate", "Работы за м2", 0, 100000, 8500), numberField("materials", "Материалы", 0, 100000000, 350000), numberField("contingency", "Резерв", 0, 100000000, 80000)],
    formula: "area * workRate + materials + contingency",
    resultText: "Ориентир бюджета ремонта: {result} руб.",
    resultFormat: "money",
    pdfTitle: "PDF-смета ремонта",
    pdfDescription: "Шаблон сметы с работами, материалами, резервом и этапами оплаты.",
    relatedItems: ["tile-calculator", "wallpaper-calculator", "roofing-calculator"]
  },
  {
    slug: "concrete-volume-calculator",
    title: "Калькулятор бетона",
    shortTitle: "бетона",
    description: "Расчет объема бетона по длине, ширине и высоте конструкции.",
    useCase: "оценка фундамента, стяжки, дорожки или площадки",
    decisionHint: "показывает примерный объем смеси в кубометрах",
    tags: ["construction", "materials", "calculator"],
    keywords: ["калькулятор бетона", "объем бетона", "бетон м3"],
    fields: [numberField("length", "Длина, м", 0.1, 1000, 6), numberField("width", "Ширина, м", 0.1, 1000, 4), numberField("height", "Высота, м", 0.01, 100, 0.2)],
    formula: "length * width * height",
    resultText: "Объем бетона: {result} м3.",
    resultFormat: "decimal",
    pdfTitle: "PDF-расчет бетона",
    pdfDescription: "Таблица объема бетона, запаса, доставки и стоимости материалов.",
    relatedItems: ["brick-calculator", "block-masonry-calculator", "repair-budget-calculator"]
  },
  {
    slug: "brick-calculator",
    title: "Калькулятор кирпича",
    shortTitle: "кирпича",
    description: "Расчет количества кирпича по площади стены, норме на м2 и запасу.",
    useCase: "предварительная закупка кирпича для кладки",
    decisionHint: "помогает оценить объем материала с учетом запаса",
    tags: ["construction", "materials", "calculator"],
    keywords: ["калькулятор кирпича", "расчет кирпича", "кирпич на м2"],
    fields: [numberField("wallArea", "Площадь стен, м2", 1, 100000, 80), numberField("bricksPerSquareMeter", "Кирпичей на м2", 1, 1000, 51), numberField("reservePercent", "Запас, %", 0, 50, 8)],
    formula: "wallArea * bricksPerSquareMeter * (1 + reservePercent / 100)",
    resultText: "Нужно кирпича: {result} шт.",
    resultFormat: "integer",
    pdfTitle: "PDF-ведомость кирпича",
    pdfDescription: "Расчет кирпича, запаса, доставки и ориентировочной стоимости.",
    relatedItems: ["block-masonry-calculator", "concrete-volume-calculator", "repair-budget-calculator"]
  },
  {
    slug: "block-masonry-calculator",
    title: "Калькулятор кладки блока",
    shortTitle: "кладки блока",
    description: "Расчет количества строительных блоков по площади стены, размеру блока и запасу.",
    useCase: "оценка газоблока, пеноблока или керамоблока перед закупкой",
    decisionHint: "показывает примерное количество блоков для стены",
    tags: ["construction", "materials", "calculator"],
    keywords: ["калькулятор блока", "кладка блока расчет", "газоблок калькулятор"],
    fields: [numberField("wallArea", "Площадь стен, м2", 1, 100000, 90), numberField("blockLength", "Длина блока, м", 0.1, 2, 0.6), numberField("blockHeight", "Высота блока, м", 0.1, 2, 0.2), numberField("reservePercent", "Запас, %", 0, 50, 7)],
    formula: "wallArea / (blockLength * blockHeight) * (1 + reservePercent / 100)",
    resultText: "Нужно блоков: {result} шт.",
    resultFormat: "integer",
    pdfTitle: "PDF-ведомость блоков",
    pdfDescription: "Расчет блоков, запаса, доставки, клея и стоимости кладки.",
    relatedItems: ["brick-calculator", "concrete-volume-calculator", "roofing-calculator"]
  },
  {
    slug: "roofing-calculator",
    title: "Калькулятор кровли",
    shortTitle: "кровли",
    description: "Расчет бюджета кровельного материала по площади, ставке за м2 и запасу.",
    useCase: "оценка кровли дома, навеса или хозяйственной постройки",
    decisionHint: "показывает ориентир стоимости материала с запасом",
    tags: ["construction", "roofing", "calculator"],
    keywords: ["калькулятор кровли", "расчет крыши", "стоимость кровли"],
    fields: [numberField("roofArea", "Площадь кровли, м2", 1, 100000, 120), numberField("materialRate", "Материал за м2", 1, 100000, 1400), numberField("reservePercent", "Запас, %", 0, 50, 10)],
    formula: "roofArea * materialRate * (1 + reservePercent / 100)",
    resultText: "Стоимость кровельного материала: {result} руб.",
    resultFormat: "money",
    pdfTitle: "PDF-расчет кровли",
    pdfDescription: "Шаблон расчета площади, материала, запаса, крепежа и доставки.",
    relatedItems: ["block-masonry-calculator", "repair-budget-calculator", "concrete-volume-calculator"]
  },
  {
    slug: "tile-calculator",
    title: "Калькулятор плитки",
    shortTitle: "плитки",
    description: "Расчет количества плитки по площади, размеру плитки и проценту запаса.",
    useCase: "закупка плитки для пола, ванной, кухни или коммерческого помещения",
    decisionHint: "помогает купить материал с запасом и без сильного перерасхода",
    tags: ["repair", "materials", "calculator"],
    keywords: ["калькулятор плитки", "расчет плитки", "плитка на м2"],
    fields: [numberField("area", "Площадь, м2", 1, 10000, 18), numberField("tileArea", "Площадь одной плитки, м2", 0.01, 10, 0.18), numberField("reservePercent", "Запас, %", 0, 50, 10)],
    formula: "area / tileArea * (1 + reservePercent / 100)",
    resultText: "Нужно плитки: {result} шт.",
    resultFormat: "integer",
    pdfTitle: "PDF-расчет плитки",
    pdfDescription: "Шаблон закупки плитки, клея, затирки, запаса и стоимости работ.",
    relatedItems: ["repair-budget-calculator", "wallpaper-calculator", "concrete-volume-calculator"]
  },
  {
    slug: "wallpaper-calculator",
    title: "Калькулятор обоев",
    shortTitle: "обоев",
    description: "Расчет количества рулонов обоев по площади стен, покрытию рулона и запасу.",
    useCase: "покупка обоев для комнаты, квартиры или офиса",
    decisionHint: "показывает число рулонов с учетом разумного запаса",
    tags: ["repair", "materials", "calculator"],
    keywords: ["калькулятор обоев", "расчет рулонов обоев", "обои онлайн"],
    fields: [numberField("wallArea", "Площадь стен, м2", 1, 10000, 42), numberField("rollCoverage", "Покрытие рулона, м2", 1, 100, 5.3), numberField("reservePercent", "Запас, %", 0, 50, 10)],
    formula: "wallArea / rollCoverage * (1 + reservePercent / 100)",
    resultText: "Нужно рулонов: {result} шт.",
    resultFormat: "integer",
    pdfTitle: "PDF-расчет обоев",
    pdfDescription: "Таблица стен, рулонов, запаса, клея и стоимости отделки.",
    relatedItems: ["repair-budget-calculator", "tile-calculator", "roofing-calculator"]
  },
  {
    slug: "daily-water-calculator",
    title: "Калькулятор воды в день",
    shortTitle: "воды в день",
    description: "Расчет ориентировочной дневной нормы воды по весу и коэффициенту активности.",
    useCase: "быстрая оценка личной нормы воды для привычек и трекера",
    decisionHint: "дает простой ориентир для ежедневного контроля",
    tags: ["health", "wellness", "calculator"],
    keywords: ["калькулятор воды", "норма воды в день", "сколько пить воды"],
    fields: [numberField("weight", "Вес, кг", 20, 300, 75), numberField("coefficient", "Мл на 1 кг", 20, 50, 30)],
    formula: "weight * coefficient",
    resultText: "Ориентир воды: {result} мл в день.",
    resultFormat: "integer",
    pdfTitle: "PDF-трекер воды",
    pdfDescription: "Дневной трекер воды, привычек и самочувствия.",
    relatedItems: ["calorie-calculator", "calorie-deficit-calculator", "steps-calculator"]
  },
  {
    slug: "calorie-deficit-calculator",
    title: "Калькулятор дефицита калорий",
    shortTitle: "дефицита калорий",
    description: "Оценка возможного снижения веса по дневному дефициту калорий и сроку.",
    useCase: "планирование питания и реалистичной цели на период",
    decisionHint: "показывает приблизительный результат при стабильном дефиците",
    tags: ["health", "fitness", "calculator"],
    keywords: ["калькулятор дефицита калорий", "дефицит калорий", "похудение расчет"],
    fields: [numberField("dailyDeficit", "Дефицит в день, ккал", 1, 3000, 500), numberField("days", "Период, дней", 1, 3650, 30)],
    formula: "dailyDeficit * days / 7700",
    resultText: "Ориентировочное снижение: {result} кг.",
    resultFormat: "decimal",
    pdfTitle: "PDF-план дефицита калорий",
    pdfDescription: "План питания, дефицита, веса и еженедельного контроля.",
    relatedItems: ["calorie-calculator", "daily-water-calculator", "protein-calculator"]
  },
  {
    slug: "steps-calculator",
    title: "Калькулятор шагов",
    shortTitle: "шагов",
    description: "Расчет примерного количества шагов по дистанции и средней длине шага.",
    useCase: "планирование прогулки, активности или челленджа",
    decisionHint: "помогает перевести километры в понятную дневную цель",
    tags: ["health", "fitness", "calculator"],
    keywords: ["калькулятор шагов", "шаги в километры", "сколько шагов"],
    fields: [numberField("distanceKm", "Дистанция, км", 0.1, 10000, 5), numberField("stepLength", "Длина шага, м", 0.2, 2, 0.75)],
    formula: "distanceKm * 1000 / stepLength",
    resultText: "Примерное количество шагов: {result}.",
    resultFormat: "integer",
    pdfTitle: "PDF-трекер шагов",
    pdfDescription: "Таблица шагов, прогулок, активности и недельных целей.",
    relatedItems: ["daily-water-calculator", "calorie-deficit-calculator", "calorie-calculator"]
  },
  {
    slug: "goal-time-calculator",
    title: "Калькулятор времени до цели",
    shortTitle: "времени до цели",
    description: "Расчет срока достижения цели по целевому объему и ежедневному прогрессу.",
    useCase: "планирование накоплений, тренировок, обучения или контент-плана",
    decisionHint: "переводит большую цель в понятное количество дней",
    tags: ["planning", "productivity", "calculator"],
    keywords: ["калькулятор времени до цели", "срок достижения цели", "план цели"],
    fields: [numberField("targetValue", "Объем цели", 1, 100000000, 100), numberField("dailyProgress", "Прогресс в день", 1, 100000000, 3)],
    formula: "targetValue / dailyProgress",
    resultText: "До цели примерно: {result} дней.",
    resultFormat: "decimal",
    pdfTitle: "PDF-план достижения цели",
    pdfDescription: "Шаблон цели, дневного прогресса, сроков и контрольных точек.",
    relatedItems: ["steps-calculator", "content-plan-template", "client-onboarding-checklist"]
  }
];

function unique(items: string[]) {
  return Array.from(new Set(items));
}

function buildProject(definition: CalculatorDefinition): GeneratedMicroProject {
  const tool: CalculatorToolConfig = {
    type: "calculator",
    fields: definition.fields,
    formula: definition.formula,
    resultText: definition.resultText,
    resultFormat: definition.resultFormat
  };

  return {
    slug: definition.slug,
    title: definition.title,
    description: definition.description,
    projectType: "calculator",
    category: "calculators",
    tags: unique([...definition.tags, "calculator"]),
    seoTitle: `${definition.title} онлайн: быстрый расчет`,
    seoDescription: definition.description,
    keywords: definition.keywords,
    contentBlocks: [
      {
        type: "fit",
        title: "Кому подойдет",
        items: [
          `Предпринимателям и специалистам, которым нужен быстрый расчет: ${definition.useCase}.`,
          "Авторам нишевых сайтов, каталогов и микросервисов.",
          "Пользователям, которым нужен понятный результат без сложной таблицы."
        ]
      },
      {
        type: "usage",
        title: "Как использовать",
        items: [
          "Введите исходные значения в поля калькулятора.",
          "Проверьте результат и при необходимости сравните несколько сценариев.",
          "Используйте расчет как ориентир, а не как юридическую, финансовую или медицинскую рекомендацию."
        ]
      },
      {
        type: "solution",
        title: "Как решает задачу",
        items: [
          definition.decisionHint,
          "Снижает риск ошибки при первичной оценке.",
          "Подводит к PDF-шаблону для сохранения и повторного использования расчета."
        ]
      }
    ],
    monetization: {
      adSlot: true,
      affiliate: true,
      paidPdf: true,
      donation: true,
      telegramCta: true
    },
    affiliateLinks: [
      {
        label: "Шаблон расчета",
        url: "https://t.me/hubnovamedia",
        description: `Партнерский слот для сервиса, шаблона или консультации по теме: ${definition.shortTitle}.`
      }
    ],
    pdfProduct: {
      title: definition.pdfTitle,
      description: definition.pdfDescription,
      price: 5,
      currency: "USD",
      cta: "Скачать PDF-версию"
    },
    faq: [
      {
        question: "Можно ли считать результат точным расчетом?",
        answer: "Нет, это ориентировочный расчет для быстрой оценки. Для финальных решений проверьте исходные данные и условия вашей ситуации."
      },
      {
        question: "Можно ли использовать калькулятор для коммерческого предложения?",
        answer: "Да, результат удобно использовать как черновую оценку перед подготовкой счета, сметы или PDF-документа."
      }
    ],
    relatedItems: definition.relatedItems,
    tool,
    toolConfig: tool
  };
}

export function generateCalculatorMicroprojects(existingSlugs: ReadonlySet<string>, count = calculatorDefinitions.length) {
  const duplicateSlugs: string[] = [];
  const projects: GeneratedMicroProject[] = [];

  for (const definition of calculatorDefinitions.slice(0, count)) {
    if (existingSlugs.has(definition.slug)) {
      duplicateSlugs.push(definition.slug);
      continue;
    }

    projects.push(buildProject(definition));
  }

  return {
    requestedCount: count,
    duplicateSlugs,
    projects
  };
}

export function repairRelatedItems<T extends { slug: string; relatedItems: string[] }>(projects: T[], availableSlugs: ReadonlySet<string>) {
  const fallbackSlugs = Array.from(availableSlugs).filter((slug) => slug.length > 0);

  return projects.map((project) => {
    const relatedItems = unique(project.relatedItems)
      .filter((slug) => slug !== project.slug && availableSlugs.has(slug));
    const fallbackItems = fallbackSlugs.filter((slug) => slug !== project.slug && !relatedItems.includes(slug));

    return {
      ...project,
      relatedItems: [...relatedItems, ...fallbackItems].slice(0, 3)
    };
  });
}

type DocumentField = {
  name: string;
  inputType: "text" | "textarea";
  label: string;
  placeholder?: string;
};

type DocumentToolConfig = {
  type: "document-generator";
  resultTitle: string;
  fields: DocumentField[];
  template: string;
};

export type GeneratedDocumentMicroProject = {
  slug: string;
  title: string;
  description: string;
  projectType: "document-generator";
  category: "documents";
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  contentBlocks: ContentBlock[];
  monetization: GeneratedMicroProject["monetization"];
  affiliateLinks: GeneratedMicroProject["affiliateLinks"];
  pdfProduct: GeneratedMicroProject["pdfProduct"];
  faq: GeneratedMicroProject["faq"];
  relatedItems: string[];
  tool: DocumentToolConfig;
  toolConfig: DocumentToolConfig;
};

type DocumentDefinition = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  keywords: string[];
  tags: string[];
  resultTitle: string;
  fields: DocumentField[];
  template: string;
  relatedItems: string[];
};

function textField(name: string, label: string, placeholder: string): DocumentField {
  return {
    name,
    inputType: "text",
    label,
    placeholder
  };
}

function textareaField(name: string, label: string, placeholder: string): DocumentField {
  return {
    name,
    inputType: "textarea",
    label,
    placeholder
  };
}

const sharedDocumentFields = [
  textField("city", "Город", "Минск"),
  textField("date", "Дата", "22 июня 2026"),
  textField("sender", "От кого", "Иванов Иван Иванович"),
  textField("recipient", "Кому", "ООО Пример")
];

const documentDefinitions: DocumentDefinition[] = [
  {
    slug: "premises-lease-agreement-generator",
    title: "Генератор договора аренды помещения",
    shortTitle: "договор аренды помещения",
    description: "Черновик договора аренды помещения с объектом, сроком, арендной платой и обязанностями сторон.",
    keywords: ["договор аренды помещения", "генератор договора аренды", "шаблон аренды"],
    tags: ["document", "contract", "real-estate"],
    resultTitle: "Черновик договора аренды",
    fields: [
      ...sharedDocumentFields,
      textField("premises", "Помещение", "офис 35 м2 по адресу ..."),
      textField("rent", "Арендная плата", "1200 долларов США в месяц"),
      textField("term", "Срок аренды", "с 1 июля 2026 по 30 июня 2027"),
      textareaField("conditions", "Особые условия", "коммунальные платежи оплачивает арендатор")
    ],
    template: "ДОГОВОР АРЕНДЫ ПОМЕЩЕНИЯ\n\nг. {city}\n{date}\n\nАрендодатель: {sender}\nАрендатор: {recipient}\n\n1. Предмет договора\nАрендодатель передает, а Арендатор принимает во временное пользование помещение: {premises}.\n\n2. Срок\nСрок аренды: {term}.\n\n3. Арендная плата\nРазмер арендной платы: {rent}.\n\n4. Особые условия\n{conditions}\n\nДокумент является черновиком и требует проверки под конкретную сделку.\n\nПодписи сторон: __________________",
    relatedItems: ["contractor-agreement-generator", "completion-act-generator", "rent-cost-calculator"]
  },
  {
    slug: "service-agreement-generator",
    title: "Генератор договора оказания услуг",
    shortTitle: "договор оказания услуг",
    description: "Черновик договора оказания услуг с предметом, сроками, оплатой и порядком приемки.",
    keywords: ["договор оказания услуг", "генератор договора услуг", "шаблон договора"],
    tags: ["document", "contract", "services"],
    resultTitle: "Черновик договора услуг",
    fields: [
      ...sharedDocumentFields,
      textareaField("service", "Услуга", "консультационные услуги по запуску рекламы"),
      textField("price", "Стоимость", "900 долларов США"),
      textField("deadline", "Срок", "до 15 июля 2026"),
      textareaField("acceptance", "Приемка", "акт подписывается после передачи результата")
    ],
    template: "ДОГОВОР ОКАЗАНИЯ УСЛУГ\n\nг. {city}\n{date}\n\nИсполнитель: {sender}\nЗаказчик: {recipient}\n\n1. Исполнитель оказывает услуги: {service}.\n2. Срок оказания услуг: {deadline}.\n3. Стоимость услуг: {price}.\n4. Порядок приемки: {acceptance}.\n\nПеред подписанием проверьте ответственность, порядок оплаты и применимое право.\n\nПодписи сторон: __________________",
    relatedItems: ["contractor-agreement-generator", "completion-act-generator", "service-invoice-template"]
  },
  {
    slug: "loan-agreement-generator",
    title: "Генератор договора займа",
    shortTitle: "договор займа",
    description: "Черновик договора займа с суммой, сроком возврата, процентами и условиями передачи денег.",
    keywords: ["договор займа", "генератор договора займа", "шаблон займа"],
    tags: ["document", "finance", "legal-template"],
    resultTitle: "Черновик договора займа",
    fields: [
      ...sharedDocumentFields,
      textField("amount", "Сумма займа", "5000 долларов США"),
      textField("returnDate", "Дата возврата", "31 декабря 2026"),
      textField("interest", "Проценты", "без процентов"),
      textareaField("transfer", "Передача денег", "денежные средства передаются наличными при подписании")
    ],
    template: "ДОГОВОР ЗАЙМА\n\nг. {city}\n{date}\n\nЗаймодавец: {sender}\nЗаемщик: {recipient}\n\nЗаймодавец передает Заемщику сумму: {amount}. Срок возврата: {returnDate}. Условия процентов: {interest}.\n\nПорядок передачи средств: {transfer}.\n\nДокумент является черновиком. Проверьте форму сделки и подтверждение передачи денег.\n\nПодписи сторон: __________________",
    relatedItems: ["receipt-generator", "loan-payment-calculator", "claim-letter-generator"]
  },
  {
    slug: "reconciliation-act-generator",
    title: "Генератор акта сверки",
    shortTitle: "акт сверки",
    description: "Черновик акта сверки взаиморасчетов между двумя сторонами за выбранный период.",
    keywords: ["акт сверки", "генератор акта сверки", "сверка взаиморасчетов"],
    tags: ["document", "accounting", "business"],
    resultTitle: "Текст акта сверки",
    fields: [
      ...sharedDocumentFields,
      textField("period", "Период", "июнь 2026"),
      textField("balance", "Итоговое сальдо", "0 рублей"),
      textareaField("basis", "Основание", "счета, акты и платежные документы за период")
    ],
    template: "АКТ СВЕРКИ ВЗАИМОРАСЧЕТОВ\n\nг. {city}\n{date}\n\nСторона 1: {sender}\nСторона 2: {recipient}\n\nСтороны провели сверку взаиморасчетов за период: {period}.\nОснование сверки: {basis}.\nИтоговое сальдо: {balance}.\n\nСтороны подтверждают корректность данных после проверки первичных документов.\n\nПодписи сторон: __________________",
    relatedItems: ["completion-act-generator", "service-invoice-template", "commercial-proposal-generator"]
  },
  {
    slug: "application-generator",
    title: "Генератор заявления",
    shortTitle: "заявление",
    description: "Генератор универсального заявления с адресатом, заявителем, просьбой и приложениями.",
    keywords: ["генератор заявления", "заявление образец", "шаблон заявления"],
    tags: ["document", "application", "generator"],
    resultTitle: "Текст заявления",
    fields: [
      ...sharedDocumentFields,
      textareaField("request", "Просьба", "прошу предоставить копию документа"),
      textareaField("reason", "Обоснование", "документ необходим для подтверждения обстоятельств"),
      textareaField("attachments", "Приложения", "копия паспорта, копия договора")
    ],
    template: "ЗАЯВЛЕНИЕ\n\nКому: {recipient}\nОт: {sender}\n\nг. {city}\n{date}\n\n{request}\n\nОбоснование:\n{reason}\n\nПриложения:\n{attachments}\n\nПеред отправкой проверьте адресата, дату и список приложений.\n\nПодпись: __________________",
    relatedItems: ["claim-letter-generator", "complaint-generator", "notice-generator"]
  },
  {
    slug: "complaint-generator",
    title: "Генератор жалобы",
    shortTitle: "жалоба",
    description: "Черновик жалобы с описанием нарушения, требованием и сроком ответа.",
    keywords: ["генератор жалобы", "жалоба образец", "написать жалобу"],
    tags: ["document", "claim", "generator"],
    resultTitle: "Текст жалобы",
    fields: [
      ...sharedDocumentFields,
      textareaField("violation", "Нарушение", "услуга оказана с нарушением сроков"),
      textareaField("demand", "Требование", "прошу устранить нарушение и сообщить о результате"),
      textField("deadline", "Срок ответа", "10 календарных дней")
    ],
    template: "ЖАЛОБА\n\nКому: {recipient}\nОт: {sender}\n\nг. {city}\n{date}\n\nСообщаю о следующем нарушении:\n{violation}\n\nТребование:\n{demand}\n\nПрошу дать письменный ответ в срок: {deadline}.\n\nДокумент требует проверки фактов и применимых правил перед отправкой.\n\nПодпись: __________________",
    relatedItems: ["claim-letter-generator", "application-generator", "notice-generator"]
  },
  {
    slug: "explanatory-note-generator",
    title: "Генератор объяснительной",
    shortTitle: "объяснительная",
    description: "Шаблон объяснительной записки с событием, причинами и подтверждающими обстоятельствами.",
    keywords: ["генератор объяснительной", "объяснительная образец", "объяснительная записка"],
    tags: ["document", "hr", "generator"],
    resultTitle: "Текст объяснительной",
    fields: [
      ...sharedDocumentFields,
      textareaField("event", "Событие", "опоздание на работу 22 июня 2026"),
      textareaField("reason", "Причина", "задержка общественного транспорта"),
      textareaField("confirmation", "Подтверждение", "могу предоставить билет или скриншот маршрута")
    ],
    template: "ОБЪЯСНИТЕЛЬНАЯ ЗАПИСКА\n\nКому: {recipient}\nОт: {sender}\n\nг. {city}\n{date}\n\nПо факту события: {event}\n\nПоясняю следующее:\n{reason}\n\nПодтверждающие обстоятельства:\n{confirmation}\n\nПодпись: __________________",
    relatedItems: ["application-generator", "notice-generator", "claim-letter-generator"]
  },
  {
    slug: "guarantee-letter-generator",
    title: "Генератор гарантийного письма",
    shortTitle: "гарантийное письмо",
    description: "Черновик гарантийного письма об оплате, выполнении обязательств или предоставлении документов.",
    keywords: ["гарантийное письмо", "генератор гарантийного письма", "шаблон письма"],
    tags: ["document", "business", "letter"],
    resultTitle: "Текст гарантийного письма",
    fields: [
      ...sharedDocumentFields,
      textareaField("obligation", "Обязательство", "гарантируем оплату счета"),
      textField("amount", "Сумма или объем", "1200 долларов США"),
      textField("deadline", "Срок исполнения", "до 30 июня 2026"),
      textareaField("basis", "Основание", "счет N 15 от 22 июня 2026")
    ],
    template: "ГАРАНТИЙНОЕ ПИСЬМО\n\nКому: {recipient}\nОт: {sender}\n\nг. {city}\n{date}\n\n{obligation} в размере/объеме: {amount}.\nСрок исполнения: {deadline}.\nОснование: {basis}.\n\nПисьмо является черновиком и требует проверки полномочий подписанта.\n\nПодпись: __________________",
    relatedItems: ["service-invoice-template", "commercial-proposal-generator", "notice-generator"]
  },
  {
    slug: "notice-generator",
    title: "Генератор уведомления",
    shortTitle: "уведомление",
    description: "Генератор уведомления о событии, изменении условий, расторжении или необходимости ответа.",
    keywords: ["генератор уведомления", "уведомление образец", "шаблон уведомления"],
    tags: ["document", "notice", "generator"],
    resultTitle: "Текст уведомления",
    fields: [
      ...sharedDocumentFields,
      textareaField("subject", "Тема уведомления", "изменение срока оказания услуги"),
      textareaField("message", "Содержание", "сообщаем о переносе срока на 5 рабочих дней"),
      textField("responseDeadline", "Срок ответа", "до 25 июня 2026")
    ],
    template: "УВЕДОМЛЕНИЕ\n\nКому: {recipient}\nОт: {sender}\n\nг. {city}\n{date}\n\nТема: {subject}\n\n{message}\n\nПросим направить ответ в срок: {responseDeadline}.\n\nПеред отправкой проверьте договорные сроки и способ направления уведомления.\n\nПодпись: __________________",
    relatedItems: ["claim-letter-generator", "application-generator", "guarantee-letter-generator"]
  },
  {
    slug: "payment-invoice-generator",
    title: "Генератор счета на оплату",
    shortTitle: "счет на оплату",
    description: "Черновик счета на оплату с плательщиком, услугой, суммой, реквизитами и сроком оплаты.",
    keywords: ["счет на оплату", "генератор счета", "шаблон счета"],
    tags: ["document", "invoice", "business"],
    resultTitle: "Текст счета",
    fields: [
      textField("invoiceNumber", "Номер счета", "15"),
      ...sharedDocumentFields,
      textareaField("items", "Позиции счета", "разработка лендинга - 1 услуга"),
      textField("amount", "Сумма", "1200 долларов США"),
      textareaField("bankDetails", "Реквизиты", "IBAN / расчетный счет / банк"),
      textField("paymentDeadline", "Срок оплаты", "до 30 июня 2026")
    ],
    template: "СЧЕТ НА ОПЛАТУ N {invoiceNumber}\n\nг. {city}\n{date}\n\nПоставщик: {sender}\nПлательщик: {recipient}\n\nПозиции:\n{items}\n\nСумма к оплате: {amount}\nСрок оплаты: {paymentDeadline}\n\nРеквизиты:\n{bankDetails}\n\nСчет является черновиком. Проверьте реквизиты, налоги и валюту платежа.\n\nПодпись: __________________",
    relatedItems: ["service-invoice-template", "commercial-proposal-generator", "reconciliation-act-generator"]
  }
];

function buildDocumentProject(definition: DocumentDefinition): GeneratedDocumentMicroProject {
  const tool: DocumentToolConfig = {
    type: "document-generator",
    resultTitle: definition.resultTitle,
    fields: definition.fields,
    template: definition.template
  };

  return {
    slug: definition.slug,
    title: definition.title,
    description: definition.description,
    projectType: "document-generator",
    category: "documents",
    tags: unique([...definition.tags, "document", "generator"]),
    seoTitle: `${definition.title} онлайн: готовый черновик`,
    seoDescription: definition.description,
    keywords: definition.keywords,
    contentBlocks: [
      {
        type: "fit",
        title: "Кому подойдет",
        items: [
          `Пользователям, которым нужен быстрый черновик: ${definition.shortTitle}.`,
          "Фрилансерам, малому бизнесу и частным лицам.",
          "Нишевым сайтам с документными генераторами."
        ]
      },
      {
        type: "usage",
        title: "Как использовать",
        items: [
          "Заполните поля генератора своими данными.",
          "Скопируйте получившийся текст в документ.",
          "Проверьте формулировки, реквизиты и применимое право перед подписанием или отправкой."
        ]
      },
      {
        type: "solution",
        title: "Как решает задачу",
        items: [
          "Снимает страх пустого листа и дает структуру документа.",
          "Помогает быстро собрать черновик без ручного копирования шаблона.",
          "Подводит к PDF-пакету для повторного использования."
        ]
      }
    ],
    monetization: {
      adSlot: true,
      affiliate: true,
      paidPdf: true,
      donation: true,
      telegramCta: true
    },
    affiliateLinks: [
      {
        label: "Проверка документа",
        url: "https://t.me/hubnovamedia",
        description: `Партнерский слот для юридической проверки или PDF-пакета по теме: ${definition.shortTitle}.`
      }
    ],
    pdfProduct: {
      title: `PDF-пакет: ${definition.shortTitle}`,
      description: `Шаблон, чек-лист проверки и пояснения для документа: ${definition.shortTitle}.`,
      price: 7,
      currency: "USD",
      cta: "Скачать PDF-версию"
    },
    faq: [
      {
        question: "Это юридическая консультация?",
        answer: "Нет, генератор создает черновик. Важные документы стоит проверять со специалистом и адаптировать под вашу юрисдикцию."
      }
    ],
    relatedItems: definition.relatedItems,
    tool,
    toolConfig: tool
  };
}

export function generateDocumentMicroprojects(existingSlugs: ReadonlySet<string>, count = documentDefinitions.length) {
  const duplicateSlugs: string[] = [];
  const projects: GeneratedDocumentMicroProject[] = [];

  for (const definition of documentDefinitions.slice(0, count)) {
    if (existingSlugs.has(definition.slug)) {
      duplicateSlugs.push(definition.slug);
      continue;
    }

    projects.push(buildDocumentProject(definition));
  }

  return {
    requestedCount: count,
    duplicateSlugs,
    projects
  };
}

type StaticProjectType = "checklist" | "template";

type StaticDefinition = {
  slug: string;
  title: string;
  description: string;
  projectType: StaticProjectType;
  category: "checklists" | "templates";
  tags: string[];
  keywords: string[];
  relatedItems: string[];
};

export type GeneratedStaticMicroProject = {
  slug: string;
  title: string;
  description: string;
  projectType: StaticProjectType;
  category: "checklists" | "templates";
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  contentBlocks: ContentBlock[];
  monetization: GeneratedMicroProject["monetization"];
  affiliateLinks: GeneratedMicroProject["affiliateLinks"];
  pdfProduct: GeneratedMicroProject["pdfProduct"];
  faq: GeneratedMicroProject["faq"];
  relatedItems: string[];
};

const checklistDefinitions: StaticDefinition[] = [
  {
    slug: "launch-landing-page-checklist",
    title: "Landing page launch checklist",
    description: "A practical checklist for publishing a simple landing page without missing forms, analytics and basic SEO.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "landing", "launch"],
    keywords: ["landing page checklist", "site launch checklist", "landing launch"],
    relatedItems: ["website-seo-checklist", "project-brief-template", "no-code-landing-studio"]
  },
  {
    slug: "client-brief-checklist",
    title: "Client brief checklist",
    description: "A compact checklist for collecting goals, audience, offer, constraints and assets before starting a client project.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "brief", "client"],
    keywords: ["client brief checklist", "project brief", "client onboarding"],
    relatedItems: ["client-onboarding-checklist", "project-brief-template", "commercial-proposal-generator"]
  },
  {
    slug: "invoice-review-checklist",
    title: "Invoice review checklist",
    description: "A checklist for checking invoice details, tax fields, payment deadline, line items and recipient data.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "invoice", "finance"],
    keywords: ["invoice checklist", "invoice review", "payment checklist"],
    relatedItems: ["payment-invoice-generator", "service-invoice-template", "vat-calculator"]
  },
  {
    slug: "rental-space-inspection-checklist",
    title: "Rental space inspection checklist",
    description: "A checklist for inspecting a small commercial space before signing a lease.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "rent", "real-estate"],
    keywords: ["rental inspection checklist", "commercial space checklist", "lease checklist"],
    relatedItems: ["rent-cost-calculator", "premises-lease-agreement-generator", "repair-budget-calculator"]
  },
  {
    slug: "telegram-bot-launch-checklist",
    title: "Telegram bot launch checklist",
    description: "A checklist for launching a small Telegram bot with commands, privacy notes, analytics and support flow.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "telegram", "bot"],
    keywords: ["telegram bot checklist", "bot launch checklist", "telegram automation"],
    relatedItems: ["telegram-growth-checklist", "content-plan-template", "telegram-niche-channel"]
  },
  {
    slug: "digital-product-release-checklist",
    title: "Digital product release checklist",
    description: "A checklist for releasing a PDF, template or mini-course with checkout, delivery and support details.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "product", "release"],
    keywords: ["digital product checklist", "pdf product launch", "template release"],
    relatedItems: ["pdf-product-launch-kit", "product-description-template", "content-plan-template"]
  },
  {
    slug: "contract-signing-checklist",
    title: "Contract signing checklist",
    description: "A checklist for reviewing parties, scope, payment, deadlines, acceptance and signatures before signing.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "contract", "legal-template"],
    keywords: ["contract checklist", "signing checklist", "agreement review"],
    relatedItems: ["service-agreement-generator", "contractor-agreement-generator", "completion-act-generator"]
  },
  {
    slug: "local-service-seo-checklist",
    title: "Local service SEO checklist",
    description: "A checklist for a small local service page: keywords, offer blocks, trust elements and contact forms.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "seo", "local"],
    keywords: ["local seo checklist", "service page seo", "small business seo"],
    relatedItems: ["website-seo-checklist", "no-code-landing-studio", "content-plan-template"]
  },
  {
    slug: "micro-saas-validation-checklist",
    title: "Micro SaaS validation checklist",
    description: "A checklist for validating a tiny SaaS idea before building the first version.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "saas", "validation"],
    keywords: ["micro saas checklist", "saas validation", "product validation"],
    relatedItems: ["small-business-profit-calculator", "goal-time-calculator", "project-brief-template"]
  },
  {
    slug: "ai-content-quality-checklist",
    title: "AI content quality checklist",
    description: "A checklist for reviewing AI-assisted content before publishing it on a microproject page.",
    projectType: "checklist",
    category: "checklists",
    tags: ["checklist", "ai", "content"],
    keywords: ["ai content checklist", "content quality checklist", "ai publishing"],
    relatedItems: ["content-plan-template", "website-seo-checklist", "commercial-proposal-generator"]
  }
];

const pdfProductDefinitions: StaticDefinition[] = [
  {
    slug: "pdf-product-launch-kit",
    title: "PDF product launch kit",
    description: "A paid PDF kit for packaging, pricing and launching a small digital product.",
    projectType: "template",
    category: "templates",
    tags: ["template", "pdf", "product"],
    keywords: ["pdf product launch", "digital product template", "paid pdf kit"],
    relatedItems: ["digital-product-release-checklist", "content-plan-template", "product-description-template"]
  },
  {
    slug: "product-description-template",
    title: "Product description template",
    description: "A PDF template for writing clear product descriptions, benefits, FAQ and purchase CTA.",
    projectType: "template",
    category: "templates",
    tags: ["template", "sales", "pdf"],
    keywords: ["product description template", "sales page pdf", "product copy template"],
    relatedItems: ["commercial-proposal-generator", "content-plan-template", "pdf-product-launch-kit"]
  },
  {
    slug: "simple-finance-tracker-pdf",
    title: "Simple finance tracker PDF",
    description: "A PDF tracker for income, expenses, margin and monthly business decisions.",
    projectType: "template",
    category: "templates",
    tags: ["template", "finance", "pdf"],
    keywords: ["finance tracker pdf", "expense tracker", "business finance template"],
    relatedItems: ["small-business-profit-calculator", "margin-calculator", "invoice-review-checklist"]
  },
  {
    slug: "service-business-starter-pack",
    title: "Service business starter pack",
    description: "A PDF pack with brief, proposal, invoice and delivery checklist for small service providers.",
    projectType: "template",
    category: "templates",
    tags: ["template", "service", "business"],
    keywords: ["service business starter pack", "service templates", "freelance pdf pack"],
    relatedItems: ["service-agreement-generator", "client-brief-checklist", "commercial-proposal-generator"]
  },
  {
    slug: "weekly-planning-pdf-template",
    title: "Weekly planning PDF template",
    description: "A PDF template for weekly goals, tasks, habits and project progress.",
    projectType: "template",
    category: "templates",
    tags: ["template", "planning", "pdf"],
    keywords: ["weekly planner pdf", "planning template", "goal planner"],
    relatedItems: ["goal-time-calculator", "steps-calculator", "daily-routine-checklist"]
  },
  {
    slug: "rental-decision-pdf-kit",
    title: "Rental decision PDF kit",
    description: "A PDF kit for comparing rental spaces, costs, risks and contract notes.",
    projectType: "template",
    category: "templates",
    tags: ["template", "rent", "pdf"],
    keywords: ["rental decision kit", "lease comparison pdf", "commercial rent template"],
    relatedItems: ["rent-cost-calculator", "rental-space-inspection-checklist", "premises-lease-agreement-generator"]
  },
  {
    slug: "construction-materials-pdf-kit",
    title: "Construction materials PDF kit",
    description: "A PDF kit for estimating concrete, bricks, blocks, roofing and repair materials.",
    projectType: "template",
    category: "templates",
    tags: ["template", "construction", "pdf"],
    keywords: ["construction materials pdf", "materials estimate template", "repair pdf kit"],
    relatedItems: ["concrete-volume-calculator", "brick-calculator", "repair-budget-calculator"]
  },
  {
    slug: "wellness-tracker-pdf-pack",
    title: "Wellness tracker PDF pack",
    description: "A PDF pack for water, calories, steps and simple daily habit tracking.",
    projectType: "template",
    category: "templates",
    tags: ["template", "wellness", "pdf"],
    keywords: ["wellness tracker pdf", "habit tracker", "health pdf template"],
    relatedItems: ["daily-water-calculator", "calorie-deficit-calculator", "steps-calculator"]
  },
  {
    slug: "telegram-content-monetization-kit",
    title: "Telegram content monetization kit",
    description: "A PDF kit for planning Telegram posts, offers, sponsor slots and paid products.",
    projectType: "template",
    category: "templates",
    tags: ["template", "telegram", "monetization"],
    keywords: ["telegram monetization kit", "telegram content planner", "telegram pdf template"],
    relatedItems: ["telegram-growth-checklist", "content-plan-template", "telegram-bot-launch-checklist"]
  },
  {
    slug: "ai-publishing-workflow-pdf",
    title: "AI publishing workflow PDF",
    description: "A PDF workflow for turning AI drafts into reviewed, structured and publishable micro-content.",
    projectType: "template",
    category: "templates",
    tags: ["template", "ai", "content"],
    keywords: ["ai publishing workflow", "ai content pdf", "content review template"],
    relatedItems: ["ai-content-quality-checklist", "content-plan-template", "website-seo-checklist"]
  }
];

function buildStaticProject(definition: StaticDefinition): GeneratedStaticMicroProject {
  return {
    slug: definition.slug,
    title: definition.title,
    description: definition.description,
    projectType: definition.projectType,
    category: definition.category,
    tags: unique(definition.tags),
    seoTitle: `${definition.title}: practical microproject template`,
    seoDescription: definition.description,
    keywords: definition.keywords,
    contentBlocks: [
      {
        type: "fit",
        title: "Who it fits",
        items: [
          "Solo founders and small teams who need a ready structure.",
          "Niche sites that package useful micro-assets.",
          "Operators who want a repeatable workflow instead of a blank page."
        ]
      },
      {
        type: "usage",
        title: "How to use",
        items: [
          "Open the checklist or template before starting the task.",
          "Adapt the fields and examples to your niche.",
          "Review the final result before publishing, sending or selling it."
        ]
      },
      {
        type: "solution",
        title: "What it solves",
        items: [
          "Turns a recurring task into a reusable asset.",
          "Reduces missed steps and inconsistent delivery.",
          "Creates a natural paid PDF product for the page."
        ]
      }
    ],
    monetization: {
      adSlot: true,
      affiliate: true,
      paidPdf: true,
      donation: true,
      telegramCta: true
    },
    affiliateLinks: [
      {
        label: "Implementation support",
        url: "https://t.me/hubnovamedia",
        description: "Partner slot for a template, consultation or automation service."
      }
    ],
    pdfProduct: {
      title: `${definition.title} PDF`,
      description: `Downloadable PDF version of ${definition.title.toLowerCase()} with practical notes and reusable sections.`,
      price: definition.projectType === "template" ? 9 : 5,
      currency: "USD",
      cta: "Download PDF version"
    },
    faq: [
      {
        question: "Can I use this as-is?",
        answer: "Use it as a starting point and adapt the details to your market, jurisdiction and operating process."
      }
    ],
    relatedItems: definition.relatedItems
  };
}

function generateStaticProjects(definitions: StaticDefinition[], existingSlugs: ReadonlySet<string>, count: number) {
  const duplicateSlugs: string[] = [];
  const projects: GeneratedStaticMicroProject[] = [];

  for (const definition of definitions.slice(0, count)) {
    if (existingSlugs.has(definition.slug)) {
      duplicateSlugs.push(definition.slug);
      continue;
    }

    projects.push(buildStaticProject(definition));
  }

  return {
    requestedCount: count,
    duplicateSlugs,
    projects
  };
}

export function generateChecklistMicroprojects(existingSlugs: ReadonlySet<string>, count = checklistDefinitions.length) {
  return generateStaticProjects(checklistDefinitions, existingSlugs, count);
}

export function generatePdfProductMicroprojects(existingSlugs: ReadonlySet<string>, count = pdfProductDefinitions.length) {
  return generateStaticProjects(pdfProductDefinitions, existingSlugs, count);
}
