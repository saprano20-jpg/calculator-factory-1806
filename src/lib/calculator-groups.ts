export const calculatorGroups = [
  {
    slug: "business",
    title: "Бизнес-калькуляторы",
    navLabel: "Бизнес-калькуляторы",
    description: "Калькуляторы маржи, наценки, окупаемости, зарплаты, аренды и операционных показателей для малого бизнеса."
  },
  {
    slug: "finance",
    title: "Финансовые калькуляторы",
    navLabel: "Финансовые калькуляторы",
    description: "Расчеты кредитов, вкладов, процентов, налогов, платежей, доходности и личного бюджета."
  },
  {
    slug: "construction",
    title: "Строительные калькуляторы",
    navLabel: "Строительные калькуляторы",
    description: "Расчет материалов, площади, объема, ремонта, кровли, плитки, кирпича, бетона и строительного бюджета."
  },
  {
    slug: "health",
    title: "Калькуляторы здоровья",
    navLabel: "Калькуляторы здоровья",
    description: "Калькуляторы воды, калорий, веса, шагов, пульса, активности и ежедневных здоровых привычек."
  },
  {
    slug: "home",
    title: "Домашние калькуляторы",
    navLabel: "Дом",
    description: "Расчеты для дома: коммунальные расходы, уборка, хранение, ремонт, расход воды, энергии и бытовой бюджет."
  },
  {
    slug: "auto",
    title: "Авто-калькуляторы",
    navLabel: "Авто",
    description: "Калькуляторы топлива, поездок, доставки, обслуживания, шин, пробега и стоимости владения автомобилем."
  }
] as const;

export type CalculatorGroupSlug = typeof calculatorGroups[number]["slug"];

export function getCalculatorGroup(slug: string) {
  return calculatorGroups.find((group) => group.slug === slug) ?? null;
}
