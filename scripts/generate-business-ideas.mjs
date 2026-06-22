import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outputPath = join(root, "src", "data", "business-ideas.ts");

const tierProfiles = [
  {
    investmentMin: 80_000,
    investmentMax: 320_000,
    paybackMonthsMin: 3,
    paybackMonthsMax: 8,
    profitMonthlyMin: 35_000,
    profitMonthlyMax: 120_000,
    difficulty: "LOW",
    experienceLevel: "BEGINNER",
    hoursPerWeekMin: 8
  },
  {
    investmentMin: 300_000,
    investmentMax: 850_000,
    paybackMonthsMin: 6,
    paybackMonthsMax: 14,
    profitMonthlyMin: 80_000,
    profitMonthlyMax: 240_000,
    difficulty: "MEDIUM",
    experienceLevel: "BEGINNER",
    hoursPerWeekMin: 14
  },
  {
    investmentMin: 850_000,
    investmentMax: 2_400_000,
    paybackMonthsMin: 10,
    paybackMonthsMax: 24,
    profitMonthlyMin: 160_000,
    profitMonthlyMax: 520_000,
    difficulty: "MEDIUM",
    experienceLevel: "BASIC",
    hoursPerWeekMin: 24
  },
  {
    investmentMin: 2_400_000,
    investmentMax: 8_000_000,
    paybackMonthsMin: 18,
    paybackMonthsMax: 42,
    profitMonthlyMin: 320_000,
    profitMonthlyMax: 1_300_000,
    difficulty: "HIGH",
    experienceLevel: "PRO",
    hoursPerWeekMin: 35
  }
];

const categoryRisk = {
  "Маркетплейсы": "Зависимость от правил площадок, комиссия, конкуренция по цене и возможные задержки поставок.",
  "Еда и напитки": "Санитарные требования, списания продуктов, зависимость от трафика и качества операционного контроля.",
  "Локальные услуги": "Нагрузка на персонал, сезонность спроса, отзывы клиентов и необходимость стабильного качества.",
  "Образование": "Доверие к экспертам, удержание учеников, конкуренция с бесплатным контентом и стоимость лидов.",
  "Недвижимость и аренда": "Долгие договоры, простой площадей, ремонтные расходы и зависимость от локации.",
  "Здоровье и спорт": "Требования к безопасности, квалификация специалистов, сезонность и высокая роль сервиса.",
  "B2B и digital": "Длинные продажи, зависимость от компетенций команды, кассовые разрывы и конкуренция агентств.",
  "Производство": "Контроль себестоимости, оборудование, брак, сроки поставок и стабильность сырья.",
  "Эко, фермы и питомцы": "Сезонность, биологические риски, локальная логистика и требования к условиям содержания.",
  "Медиа и события": "Нерегулярный спрос, зависимость от портфолио, репутационные риски и проектная загрузка."
};

const categoryDescription = {
  "Маркетплейсы": "можно запускать с небольшим складом, понятной юнит-экономикой и быстрыми тестами спроса.",
  "Еда и напитки": "держится на потоке, повторных покупках и аккуратном контроле маржи.",
  "Локальные услуги": "быстро проверяется в одном районе и хорошо масштабируется через стандарты сервиса.",
  "Образование": "монетизирует экспертизу, доверие и регулярные программы обучения.",
  "Недвижимость и аренда": "создает предсказуемый денежный поток за счет полезной площади или оборудования.",
  "Здоровье и спорт": "строится на привычках клиентов, персональном подходе и повторных абонементах.",
  "B2B и digital": "помогает компаниям экономить время, получать лиды или автоматизировать процессы.",
  "Производство": "создает материальный продукт с контролируемой себестоимостью и понятными каналами продаж.",
  "Эко, фермы и питомцы": "растет на спросе на экологичность, локальные продукты и заботу о домашних животных.",
  "Медиа и события": "зарабатывает на внимании, контенте, впечатлениях и проектных услугах."
};

const modeLabels = {
  offline: "офлайн-бизнес",
  online: "онлайн-бизнес",
  hybrid: "гибридная модель"
};

const expansionVariants = [
  {
    suffix: "",
    title: (title) => title,
    description:
      "Базовый формат подходит для первичной проверки рынка и аккуратного запуска без лишних постоянных расходов.",
    investmentMultiplier: 1,
    profitMultiplier: 1,
    tierDelta: 0,
    hoursDelta: 0,
    mode: null
  },
  {
    suffix: "mini",
    title: (title) => `Мини-формат: ${title}`,
    description:
      "Мини-формат снижает стартовые вложения и помогает проверить спрос на одной локации, одной услуге или одном товарном сегменте.",
    investmentMultiplier: 0.58,
    profitMultiplier: 0.64,
    tierDelta: -1,
    hoursDelta: -4,
    mode: null
  },
  {
    suffix: "online",
    title: (title) => `Онлайн-модель: ${title}`,
    description:
      "Онлайн-модель делает упор на удаленные продажи, контент, маркетплейсы, лидогенерацию и простую аналитику заявок.",
    investmentMultiplier: 0.72,
    profitMultiplier: 0.78,
    tierDelta: -1,
    hoursDelta: -2,
    mode: "online"
  },
  {
    suffix: "small-town",
    title: (title) => `${title} для маленького города`,
    description:
      "Версия для маленького города строится на локальном доверии, повторных клиентах, понятной цене и близости к аудитории.",
    investmentMultiplier: 0.84,
    profitMultiplier: 0.82,
    tierDelta: 0,
    hoursDelta: 1,
    mode: "offline"
  },
  {
    suffix: "premium",
    title: (title) => `Премиум-формат: ${title}`,
    description:
      "Премиум-формат требует более сильной упаковки, сервиса и контроля качества, но может давать выше средний чек.",
    investmentMultiplier: 1.42,
    profitMultiplier: 1.36,
    tierDelta: 1,
    hoursDelta: 5,
    mode: null
  }
];

const sources = [
  ["ozon-pvz", "Пункт выдачи Ozon", "Маркетплейсы", 2, "offline"],
  ["wildberries-pvz", "Пункт выдачи Wildberries", "Маркетплейсы", 2, "offline"],
  ["marketplace-resale", "Перепродажа товаров на маркетплейсах", "Маркетплейсы", 1, "online"],
  ["private-label-cosmetics", "Private label косметики", "Маркетплейсы", 2, "hybrid"],
  ["niche-online-store", "Нишевый интернет-магазин", "Маркетплейсы", 1, "online"],
  ["handmade-shop", "Магазин handmade-товаров", "Маркетплейсы", 0, "online"],
  ["digital-products-shop", "Магазин цифровых продуктов", "Маркетплейсы", 0, "online"],
  ["marketplace-analytics-service", "Сервис аналитики для продавцов", "Маркетплейсы", 1, "online"],
  ["product-card-studio", "Студия карточек товаров", "Маркетплейсы", 0, "online"],
  ["fulfillment-micro-warehouse", "Микро-фулфилмент склад", "Маркетплейсы", 2, "offline"],
  ["dropshipping-store", "Dropshipping-магазин", "Маркетплейсы", 0, "online"],
  ["local-brand-store", "Магазин локального бренда", "Маркетплейсы", 1, "hybrid"],
  ["used-electronics-resale", "Перепродажа б/у электроники", "Маркетплейсы", 1, "hybrid"],
  ["subscription-box", "Подписочные боксы", "Маркетплейсы", 1, "hybrid"],
  ["marketplace-photo-studio", "Фотостудия для маркетплейсов", "Маркетплейсы", 1, "offline"],
  ["qr-menu-for-cafes", "QR-меню для кафе", "Маркетплейсы", 0, "online"],
  ["telegram-shop", "Магазин в Telegram", "Маркетплейсы", 0, "online"],
  ["b2b-supplies-store", "B2B-магазин расходников", "Маркетплейсы", 2, "hybrid"],
  ["eco-products-store", "Интернет-магазин эко-товаров", "Маркетплейсы", 1, "online"],
  ["kids-goods-marketplace", "Магазин детских товаров", "Маркетплейсы", 1, "hybrid"],
  ["coffee-to-go", "Кофе с собой", "Еда и напитки", 1, "offline"],
  ["bubble-tea-point", "Точка bubble tea", "Еда и напитки", 1, "offline"],
  ["dark-kitchen", "Dark kitchen", "Еда и напитки", 2, "offline"],
  ["lunch-delivery", "Доставка офисных обедов", "Еда и напитки", 1, "hybrid"],
  ["bakery-micro", "Мини-пекарня", "Еда и напитки", 2, "offline"],
  ["healthy-meal-prep", "Рационы здорового питания", "Еда и напитки", 1, "hybrid"],
  ["shawarma-kiosk", "Шаурма-киоск", "Еда и напитки", 2, "offline"],
  ["smoothie-bar", "Смузи-бар", "Еда и напитки", 1, "offline"],
  ["vending-snacks", "Снековые вендинговые автоматы", "Еда и напитки", 1, "offline"],
  ["craft-desserts", "Крафтовые десерты", "Еда и напитки", 0, "hybrid"],
  ["mobile-coffee-cart", "Мобильная кофейная тележка", "Еда и напитки", 1, "offline"],
  ["dumpling-production", "Производство пельменей", "Еда и напитки", 2, "offline"],
  ["farm-products-delivery", "Доставка фермерских продуктов", "Еда и напитки", 1, "hybrid"],
  ["catering-for-offices", "Кейтеринг для офисов", "Еда и напитки", 2, "offline"],
  ["pizza-corner", "Пицца-точка у дома", "Еда и напитки", 2, "offline"],
  ["salad-bar", "Салат-бар", "Еда и напитки", 1, "offline"],
  ["tea-corner", "Чайный корнер", "Еда и напитки", 1, "offline"],
  ["frozen-semi-products", "Замороженные полуфабрикаты", "Еда и напитки", 2, "hybrid"],
  ["breakfast-delivery", "Доставка завтраков", "Еда и напитки", 0, "hybrid"],
  ["food-truck-events", "Фудтрак на событиях", "Еда и напитки", 2, "offline"],
  ["car-wash", "Автомойка самообслуживания", "Локальные услуги", 2, "offline"],
  ["mobile-car-wash", "Выездная автомойка", "Локальные услуги", 1, "offline"],
  ["detailing-studio", "Детейлинг-студия", "Локальные услуги", 2, "offline"],
  ["tire-service", "Шиномонтаж", "Локальные услуги", 1, "offline"],
  ["shoe-repair", "Ремонт обуви", "Локальные услуги", 0, "offline"],
  ["key-duplication", "Изготовление ключей", "Локальные услуги", 0, "offline"],
  ["dry-cleaning-collection", "Пункт приема химчистки", "Локальные услуги", 1, "offline"],
  ["cleaning-service", "Клининговая служба", "Локальные услуги", 1, "offline"],
  ["handyman-service", "Мастер на час", "Локальные услуги", 0, "offline"],
  ["small-repair-brigade", "Бригада мелкого ремонта", "Локальные услуги", 1, "offline"],
  ["window-cleaning", "Мойка окон и витрин", "Локальные услуги", 0, "offline"],
  ["appliance-repair", "Ремонт бытовой техники", "Локальные услуги", 1, "offline"],
  ["smartphone-repair", "Ремонт смартфонов", "Локальные услуги", 1, "offline"],
  ["furniture-assembly", "Сборка мебели", "Локальные услуги", 0, "offline"],
  ["moving-service", "Сервис переездов", "Локальные услуги", 1, "offline"],
  ["pet-grooming", "Груминг-салон", "Локальные услуги", 1, "offline"],
  ["beauty-room", "Кабинет бьюти-услуг", "Локальные услуги", 1, "offline"],
  ["nail-studio", "Нейл-студия", "Локальные услуги", 1, "offline"],
  ["barber-corner", "Барбер-корнер", "Локальные услуги", 2, "offline"],
  ["massage-cabinet", "Массажный кабинет", "Локальные услуги", 1, "offline"],
  ["english-online-school", "Онлайн-школа английского", "Образование", 1, "online"],
  ["math-tutoring", "Репетиторство по математике", "Образование", 0, "online"],
  ["exam-prep-center", "Центр подготовки к экзаменам", "Образование", 2, "hybrid"],
  ["coding-for-kids", "Курсы программирования для детей", "Образование", 1, "hybrid"],
  ["smm-courses", "Курсы SMM", "Образование", 0, "online"],
  ["marketplace-seller-school", "Школа продавцов маркетплейсов", "Образование", 1, "online"],
  ["accounting-for-ip", "Бухгалтерия для ИП", "Образование", 0, "online"],
  ["legal-consulting", "Юридические консультации", "Образование", 0, "online"],
  ["career-coaching", "Карьерный коучинг", "Образование", 0, "online"],
  ["fitness-coaching", "Фитнес-коучинг онлайн", "Образование", 0, "online"],
  ["speech-therapy-online", "Онлайн-логопед", "Образование", 0, "online"],
  ["kids-robotics-club", "Клуб робототехники для детей", "Образование", 2, "offline"],
  ["design-bootcamp", "Дизайн-буткемп", "Образование", 1, "online"],
  ["hr-recruiting-agency", "HR-рекрутинговое агентство", "Образование", 1, "online"],
  ["sales-training", "Тренинги продаж", "Образование", 1, "hybrid"],
  ["ai-tools-workshop", "Практикумы по AI-инструментам", "Образование", 0, "online"],
  ["language-speaking-club", "Разговорный клуб языков", "Образование", 0, "hybrid"],
  ["music-lessons-studio", "Студия музыкальных уроков", "Образование", 1, "offline"],
  ["driving-theory-school", "Школа теории вождения", "Образование", 1, "hybrid"],
  ["financial-literacy-club", "Клуб финансовой грамотности", "Образование", 0, "online"],
  ["mini-storage", "Мини-склады для хранения", "Недвижимость и аренда", 3, "offline"],
  ["rental-tools", "Аренда инструментов", "Недвижимость и аренда", 1, "offline"],
  ["coworking-room", "Мини-коворкинг", "Недвижимость и аренда", 2, "offline"],
  ["photo-studio-rental", "Фотостудия в аренду", "Недвижимость и аренда", 2, "offline"],
  ["event-space", "Пространство для мероприятий", "Недвижимость и аренда", 3, "offline"],
  ["apartment-sublease", "Субаренда квартир", "Недвижимость и аренда", 2, "offline"],
  ["coliving-management", "Управление коливингом", "Недвижимость и аренда", 3, "offline"],
  ["hostel-mini", "Мини-хостел", "Недвижимость и аренда", 3, "offline"],
  ["vending-laundry", "Прачечная самообслуживания", "Недвижимость и аренда", 2, "offline"],
  ["self-service-car-vacuum", "Пылесос самообслуживания для авто", "Недвижимость и аренда", 1, "offline"],
  ["bike-rental", "Прокат велосипедов", "Недвижимость и аренда", 1, "offline"],
  ["scooter-rental-service", "Прокат самокатов", "Недвижимость и аренда", 2, "offline"],
  ["dress-rental", "Прокат платьев", "Недвижимость и аренда", 1, "hybrid"],
  ["baby-equipment-rental", "Аренда детского оборудования", "Недвижимость и аренда", 1, "hybrid"],
  ["sport-equipment-rental", "Аренда спортинвентаря", "Недвижимость и аренда", 1, "offline"],
  ["projector-rental", "Аренда проекторов", "Недвижимость и аренда", 0, "hybrid"],
  ["warehouse-sublease", "Субаренда складских ячеек", "Недвижимость и аренда", 2, "offline"],
  ["parking-space-management", "Управление парковочными местами", "Недвижимость и аренда", 2, "offline"],
  ["holiday-home-management", "Управление посуточной арендой", "Недвижимость и аренда", 1, "hybrid"],
  ["office-pods", "Офисные капсулы в аренду", "Недвижимость и аренда", 3, "offline"],
  ["gym", "Тренажерный зал", "Здоровье и спорт", 3, "offline"],
  ["boutique-fitness-studio", "Бутик-фитнес студия", "Здоровье и спорт", 2, "offline"],
  ["yoga-studio", "Йога-студия", "Здоровье и спорт", 1, "offline"],
  ["pilates-room", "Пилатес-кабинет", "Здоровье и спорт", 1, "offline"],
  ["cycling-studio", "Сайкл-студия", "Здоровье и спорт", 2, "offline"],
  ["personal-training", "Персональные тренировки", "Здоровье и спорт", 0, "hybrid"],
  ["stretching-studio", "Стретчинг-студия", "Здоровье и спорт", 1, "offline"],
  ["sauna-spa-room", "Сауна и SPA-комната", "Здоровье и спорт", 3, "offline"],
  ["salt-room", "Соляная комната", "Здоровье и спорт", 2, "offline"],
  ["healthy-sleep-consulting", "Консалтинг по здоровому сну", "Здоровье и спорт", 0, "online"],
  ["nutrition-consulting", "Консультации нутрициолога", "Здоровье и спорт", 0, "online"],
  ["sports-nutrition-shop", "Магазин спортивного питания", "Здоровье и спорт", 1, "hybrid"],
  ["recovery-massage", "Восстановительный массаж", "Здоровье и спорт", 1, "offline"],
  ["kids-sports-section", "Детская спортивная секция", "Здоровье и спорт", 1, "offline"],
  ["dance-studio", "Танцевальная студия", "Здоровье и спорт", 1, "offline"],
  ["outdoor-bootcamp", "Outdoor bootcamp", "Здоровье и спорт", 0, "offline"],
  ["corporate-wellness", "Корпоративный wellness", "Здоровье и спорт", 1, "hybrid"],
  ["posture-school", "Школа осанки", "Здоровье и спорт", 0, "hybrid"],
  ["home-fitness-app", "Домашний фитнес-сервис", "Здоровье и спорт", 1, "online"],
  ["biohacking-checkups", "Пакеты biohacking-чекапов", "Здоровье и спорт", 2, "hybrid"],
  ["landing-page-studio", "Студия лендингов", "B2B и digital", 0, "online"],
  ["crm-implementation", "Внедрение CRM", "B2B и digital", 1, "online"],
  ["no-code-automation", "No-code автоматизация", "B2B и digital", 0, "online"],
  ["bookkeeping-outsourcing", "Аутсорсинг бухгалтерии", "B2B и digital", 1, "online"],
  ["payroll-service", "Сервис расчета зарплат", "B2B и digital", 1, "online"],
  ["call-center-small-business", "Мини call-центр для малого бизнеса", "B2B и digital", 2, "hybrid"],
  ["lead-generation-agency", "Агентство лидогенерации", "B2B и digital", 1, "online"],
  ["context-ads-agency", "Агентство контекстной рекламы", "B2B и digital", 0, "online"],
  ["local-seo-studio", "Локальная SEO-студия", "B2B и digital", 0, "online"],
  ["cybersecurity-audit", "Аудит кибербезопасности", "B2B и digital", 1, "online"],
  ["cloud-migration", "Миграция бизнеса в облако", "B2B и digital", 1, "online"],
  ["ux-audit-service", "UX-аудит сайтов", "B2B и digital", 0, "online"],
  ["chatbot-development", "Разработка чат-ботов", "B2B и digital", 0, "online"],
  ["document-automation", "Автоматизация документов", "B2B и digital", 1, "online"],
  ["franchise-packaging", "Упаковка франшиз", "B2B и digital", 1, "hybrid"],
  ["tender-support", "Тендерное сопровождение", "B2B и digital", 1, "online"],
  ["procurement-outsourcing", "Аутсорсинг закупок", "B2B и digital", 1, "hybrid"],
  ["b2b-market-research", "B2B-исследования рынка", "B2B и digital", 0, "online"],
  ["virtual-assistant-agency", "Агентство виртуальных ассистентов", "B2B и digital", 1, "online"],
  ["data-dashboard-studio", "Студия аналитических дашбордов", "B2B и digital", 1, "online"],
  ["candle-production", "Производство свечей", "Производство", 0, "hybrid"],
  ["soap-production", "Производство мыла", "Производство", 0, "hybrid"],
  ["furniture-workshop", "Мебельная мастерская", "Производство", 2, "offline"],
  ["t-shirt-printing", "Печать на футболках", "Производство", 1, "hybrid"],
  ["laser-cutting", "Лазерная резка", "Производство", 1, "offline"],
  ["3d-printing", "3D-печать на заказ", "Производство", 1, "hybrid"],
  ["packaging-production", "Производство упаковки", "Производство", 2, "offline"],
  ["sewing-atelier", "Швейное ателье", "Производство", 1, "offline"],
  ["leather-goods-workshop", "Мастерская изделий из кожи", "Производство", 1, "hybrid"],
  ["ceramic-studio", "Керамическая студия", "Производство", 1, "offline"],
  ["souvenir-production", "Производство сувениров", "Производство", 1, "hybrid"],
  ["metal-engraving", "Гравировка по металлу", "Производство", 0, "offline"],
  ["modular-greenhouses", "Модульные теплицы", "Производство", 2, "offline"],
  ["pet-accessories-production", "Аксессуары для питомцев", "Производство", 0, "hybrid"],
  ["kids-furniture", "Детская мебель на заказ", "Производство", 2, "offline"],
  ["eco-bags-production", "Производство эко-сумок", "Производство", 1, "hybrid"],
  ["home-decor-workshop", "Мастерская декора для дома", "Производство", 0, "hybrid"],
  ["mini-printing-house", "Мини-типография", "Производство", 2, "offline"],
  ["signboard-production", "Производство вывесок", "Производство", 2, "offline"],
  ["custom-kitchen-fronts", "Фасады для кухонь на заказ", "Производство", 2, "offline"],
  ["microgreens-farm", "Ферма микрозелени", "Эко, фермы и питомцы", 1, "offline"],
  ["mushroom-farm", "Грибная ферма", "Эко, фермы и питомцы", 2, "offline"],
  ["berry-greenhouse", "Ягодная теплица", "Эко, фермы и питомцы", 3, "offline"],
  ["hydroponic-greens", "Гидропонная зелень", "Эко, фермы и питомцы", 2, "offline"],
  ["flower-shop-studio", "Цветочная студия", "Эко, фермы и питомцы", 1, "offline"],
  ["plant-care-service", "Сервис ухода за растениями", "Эко, фермы и питомцы", 0, "offline"],
  ["pet-hotel", "Гостиница для животных", "Эко, фермы и питомцы", 2, "offline"],
  ["dog-walking-service", "Выгул собак", "Эко, фермы и питомцы", 0, "offline"],
  ["pet-food-store", "Магазин кормов для питомцев", "Эко, фермы и питомцы", 1, "hybrid"],
  ["aquarium-service", "Обслуживание аквариумов", "Эко, фермы и питомцы", 0, "offline"],
  ["compost-service", "Сервис компостирования", "Эко, фермы и питомцы", 1, "offline"],
  ["waste-sorting-point", "Пункт сортировки отходов", "Эко, фермы и питомцы", 2, "offline"],
  ["reusable-cup-service", "Сервис многоразовых стаканов", "Эко, фермы и питомцы", 1, "hybrid"],
  ["eco-cleaning-products", "Эко-средства для уборки", "Эко, фермы и питомцы", 1, "hybrid"],
  ["urban-garden-kits", "Наборы для городского огорода", "Эко, фермы и питомцы", 0, "online"],
  ["beekeeping-products", "Продукты пчеловодства", "Эко, фермы и питомцы", 1, "hybrid"],
  ["farm-tourism", "Фермерский туризм", "Эко, фермы и питомцы", 3, "offline"],
  ["organic-eggs", "Органические яйца", "Эко, фермы и питомцы", 2, "offline"],
  ["greenhouse-seedlings", "Рассада для теплиц", "Эко, фермы и питомцы", 1, "offline"],
  ["landscaping-service", "Ландшафтный сервис", "Эко, фермы и питомцы", 1, "offline"],
  ["podcast-studio", "Подкаст-студия", "Медиа и события", 1, "offline"],
  ["youtube-production", "Продакшн для YouTube", "Медиа и события", 1, "hybrid"],
  ["short-video-agency", "Агентство коротких видео", "Медиа и события", 0, "online"],
  ["wedding-agency", "Свадебное агентство", "Медиа и события", 1, "offline"],
  ["event-decor", "Декор мероприятий", "Медиа и события", 1, "offline"],
  ["corporate-events", "Корпоративные мероприятия", "Медиа и события", 1, "offline"],
  ["photo-video-service", "Фото- и видеосъемка", "Медиа и события", 1, "hybrid"],
  ["smm-studio", "SMM-студия", "Медиа и события", 0, "online"],
  ["influencer-management", "Менеджмент блогеров", "Медиа и события", 0, "online"],
  ["local-media", "Локальное медиа", "Медиа и события", 1, "hybrid"],
  ["newsletter-business", "Платная email-рассылка", "Медиа и события", 0, "online"],
  ["design-subscription", "Дизайн по подписке", "Медиа и события", 0, "online"],
  ["brand-strategy-studio", "Студия бренд-стратегии", "Медиа и события", 1, "online"],
  ["voiceover-studio", "Студия озвучки", "Медиа и события", 1, "offline"],
  ["children-party-service", "Детские праздники", "Медиа и события", 1, "offline"],
  ["quest-room", "Квест-комната", "Медиа и события", 2, "offline"],
  ["board-game-club", "Клуб настольных игр", "Медиа и события", 1, "offline"],
  ["merch-for-creators", "Мерч для авторов", "Медиа и события", 1, "hybrid"],
  ["online-community", "Платное онлайн-сообщество", "Медиа и события", 0, "online"],
  ["micro-saas-for-events", "Micro-SaaS для мероприятий", "Медиа и события", 1, "online"]
];

function vary(base, index, key) {
  const multipliers = {
    investmentMin: [1, 1.08, 0.92, 1.16, 0.86],
    investmentMax: [1, 1.12, 0.95, 1.2, 0.9],
    profitMonthlyMin: [1, 1.15, 0.9, 1.25, 0.85],
    profitMonthlyMax: [1, 1.1, 0.94, 1.18, 0.88]
  };
  const multiplier = multipliers[key]?.[index % 5] ?? 1;
  return Math.round((base * multiplier) / 5_000) * 5_000;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

const ideas = sources.flatMap(([slug, title, category, tier, mode], sourceIndex) => {
  return expansionVariants.map((variant, variantIndex) => {
    const index = sourceIndex * expansionVariants.length + variantIndex;
    const adjustedTier = clamp(tier + variant.tierDelta, 0, tierProfiles.length - 1);
    const profile = tierProfiles[adjustedTier];
    const finalMode = variant.mode ?? mode;
    const paybackShift = index % 4;
    const finalSlug = variant.suffix ? `${slug}-${variant.suffix}` : slug;
    const finalTitle = variant.title(title);
    const investmentMin = Math.max(25_000, vary(profile.investmentMin, index, "investmentMin") * variant.investmentMultiplier);
    const investmentMax = Math.max(investmentMin + 30_000, vary(profile.investmentMax, index, "investmentMax") * variant.investmentMultiplier);
    const profitMonthlyMin = Math.max(12_000, vary(profile.profitMonthlyMin, index, "profitMonthlyMin") * variant.profitMultiplier);
    const profitMonthlyMax = Math.max(profitMonthlyMin + 20_000, vary(profile.profitMonthlyMax, index, "profitMonthlyMax") * variant.profitMultiplier);

    return {
      slug: finalSlug,
      title: finalTitle,
      description: `${finalTitle} — ${modeLabels[finalMode]}, который ${categoryDescription[category]} ${variant.description} MVP стоит начинать с проверки спроса, простого учета заявок и одного сильного канала продаж.`,
      investmentMin: Math.round(investmentMin / 5_000) * 5_000,
      investmentMax: Math.round(investmentMax / 5_000) * 5_000,
      paybackMonthsMin: profile.paybackMonthsMin + (paybackShift > 1 ? 1 : 0),
      paybackMonthsMax: profile.paybackMonthsMax + paybackShift,
      profitMonthlyMin: Math.round(profitMonthlyMin / 5_000) * 5_000,
      profitMonthlyMax: Math.round(profitMonthlyMax / 5_000) * 5_000,
      risks: categoryRisk[category],
      difficulty: profile.difficulty,
      category,
      experienceLevel: profile.experienceLevel,
      hoursPerWeekMin: Math.max(4, profile.hoursPerWeekMin + (index % 3) * 2 + variant.hoursDelta),
      online: finalMode !== "offline"
    };
  });
});

const content = `export type Difficulty = "LOW" | "MEDIUM" | "HIGH";
export type ExperienceLevel = "BEGINNER" | "BASIC" | "PRO";

export type BusinessIdea = {
  slug: string;
  title: string;
  description: string;
  investmentMin: number;
  investmentMax: number;
  paybackMonthsMin: number;
  paybackMonthsMax: number;
  profitMonthlyMin: number;
  profitMonthlyMax: number;
  risks: string;
  difficulty: Difficulty;
  category: string;
  experienceLevel: ExperienceLevel;
  hoursPerWeekMin: number;
  online: boolean;
};

export const businessIdeas = ${JSON.stringify(ideas, null, 2)} satisfies BusinessIdea[];
`;

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, content, "utf8");

console.log(`Generated ${ideas.length} business ideas at ${outputPath}`);
