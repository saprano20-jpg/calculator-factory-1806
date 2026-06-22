import { NextResponse } from "next/server";
import { buildPdfPages, getMicroProjectBySlug } from "@/lib/microprojects";
import { createSimplePdf } from "@/lib/simple-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ToolPdfRouteProps = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, { params }: ToolPdfRouteProps) {
  const { slug } = await params;
  const project = getMicroProjectBySlug(slug);

  if (!project) {
    return NextResponse.json({ error: "Калькулятор не найден" }, { status: 404 });
  }

  const pdf = await createSimplePdf(buildPdfPages(project));

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Cache-Control": "no-store",
      "Content-Disposition": `attachment; filename="${project.slug}-formula.pdf"`,
      "Content-Type": "application/pdf"
    }
  });
}
