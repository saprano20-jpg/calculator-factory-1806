import { NextRequest, NextResponse } from "next/server";
import { getBusinessIdeaBySlug } from "@/lib/catalog";
import { buildDigitalProduct, isDemoPdfSlug } from "@/lib/digital-product";
import { verifyPaidPdfAccessToken } from "@/lib/pdf-access";
import { createSimplePdf } from "@/lib/simple-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PdfRouteProps = {
  params: Promise<{ slug: string }>;
};

export async function GET(request: NextRequest, { params }: PdfRouteProps) {
  const { slug } = await params;
  const idea = await getBusinessIdeaBySlug(slug);

  if (!idea) {
    return NextResponse.json({ error: "Бизнес-идея не найдена" }, { status: 404 });
  }

  const access = request.nextUrl.searchParams.get("access");
  const token = request.nextUrl.searchParams.get("token");
  const isFullDemo = access === "demo-full" && isDemoPdfSlug(idea.slug);
  const isPaidAccess = access === "paid" && verifyPaidPdfAccessToken(idea.slug, token);
  const product = buildDigitalProduct(idea);
  const pages = buildPdfPages(product, isFullDemo || isPaidAccess ? "full" : "preview");
  const pdf = await createSimplePdf(pages);
  const filename = `${idea.slug}-${isFullDemo || isPaidAccess ? "full" : "preview"}-business-plan.pdf`;

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store"
    }
  });
}

function buildPdfPages(product: ReturnType<typeof buildDigitalProduct>, mode: "preview" | "full") {
  const pages = [
    {
      title: product.title,
      lines: [
        product.subtitle,
        "Цифровой продукт: бизнес-план, финансовая модель, чек-лист запуска и первые действия.",
        "Что входит в полный PDF:",
        "Финансовая модель",
        "Расходы",
        "Чек-лист",
        "Пошаговый план",
        "Риски",
        "Окупаемость",
        mode === "preview"
          ? "Бесплатная версия: первые 2 страницы. Полный PDF доступен после оплаты."
          : "Полный demo PDF. Для реальных покупок доступ выдается после оплаты Telegram Stars.",
        "PDF сгенерирован на русском языке с embedded Unicode TTF-шрифтом Noto Sans."
      ]
    },
    {
      title: "Краткий бизнес-план",
      lines: product.pdfBusinessPlan
    },
    {
      title: "Финансовая модель",
      lines: product.financialModel.map((row) => `${row.metric}: ${row.value}. ${row.note}`)
    },
    {
      title: "Список расходов",
      lines: product.expenses.map((expense) => `${expense.name}: ${expense.amountMin}-${expense.amountMax}`)
    },
    {
      title: "Чек-лист запуска",
      lines: product.launchChecklist.map((item, index) => `${index + 1}. ${item}`)
    },
    {
      title: "Первые действия",
      lines: product.firstActions.map((item, index) => `${index + 1}. ${item}`)
    }
  ];

  return mode === "preview" ? pages.slice(0, 2) : pages;
}
