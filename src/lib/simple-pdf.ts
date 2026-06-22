import PDFDocument from "pdfkit";
import path from "node:path";

type PdfPage = {
  title: string;
  lines: string[];
};

const fontPath = path.join(process.cwd(), "src", "assets", "fonts", "NotoSans-Regular.ttf");

export async function createSimplePdf(pages: PdfPage[]) {
  const doc = new PDFDocument({
    size: "A4",
    margin: 48,
    bufferPages: false,
    font: fontPath,
    info: {
      Title: "PDF бизнес-план",
      Author: "Бизнес по бюджету",
      Subject: "Бизнес-план, финансовая модель, чек-лист запуска",
      Creator: "Бизнес по бюджету"
    }
  });

  doc.registerFont("NotoSans", fontPath);
  doc.font("NotoSans");

  const chunks: Buffer[] = [];

  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  const result = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  pages.forEach((page, index) => {
    if (index > 0) {
      doc.addPage();
    }

    doc
      .font("NotoSans")
      .fontSize(19)
      .fillColor("#101314")
      .text(page.title, { lineGap: 4 });

    doc
      .moveDown(0.4)
      .fontSize(9)
      .fillColor("#667275")
      .text(`Бизнес по бюджету / страница ${index + 1}`, { lineGap: 2 });

    doc.moveDown(1);

    for (const line of page.lines) {
      const isListItem = /^\d+\./.test(line) || line.startsWith("- ");

      doc
        .fontSize(isListItem ? 10.5 : 11)
        .fillColor("#101314")
        .text(line, {
          width: 498,
          lineGap: 5,
          paragraphGap: 7
        });
    }
  });

  doc.end();

  return result;
}
