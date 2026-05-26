import PDFDocument from "pdfkit";
import { PassThrough } from "stream";

type ReceiptInput = {
  invoiceName: string;
  firstName: string;
  lastName: string;
  amount: number;
  currency: string;
  description: string;
  status: string;
  statusDate: Date;
  createdAt: Date;
  code: string;
};

export function buildReceiptPdf(input: ReceiptInput): PassThrough {
  const {
    invoiceName,
    firstName,
    lastName,
    amount,
    currency,
    description,
    status,
    statusDate,
    createdAt,
    code,
  } = input;

  const doc = new PDFDocument({ margin: 50, size: "A4" });
  const stream = new PassThrough();
  doc.pipe(stream);

  const W = doc.page.width;
  const MARGIN = 50;
  const CONTENT_W = W - MARGIN * 2;

  // Header bar
  doc.rect(0, 0, W, 80).fill("#1a1a1a");
  doc
    .fillColor("#ffffff")
    .fontSize(18)
    .font("Helvetica-Bold")
    .text("Brave New Mongolia Tours", MARGIN, 26, { width: CONTENT_W });
  doc
    .fillColor("#aaaaaa")
    .fontSize(10)
    .font("Helvetica")
    .text("bravenewmongoliatours.com", MARGIN, 50, { width: CONTENT_W });

  let y = 110;

  // Receipt label & code
  doc
    .fillColor("#888888")
    .fontSize(10)
    .font("Helvetica")
    .text("RECEIPT", MARGIN, y);
  doc
    .fillColor("#1a1a1a")
    .fontSize(10)
    .font("Helvetica")
    .text(`#${code}`, W - MARGIN - 120, y, { width: 120, align: "right" });

  y += 18;

  // Invoice name
  doc
    .fillColor("#1a1a1a")
    .fontSize(22)
    .font("Helvetica-Bold")
    .text(invoiceName, MARGIN, y, { width: CONTENT_W });

  y += doc.currentLineHeight() + 6;

  doc
    .fillColor("#555555")
    .fontSize(11)
    .font("Helvetica")
    .text(`${firstName} ${lastName}`, MARGIN, y);

  y += 30;

  // Divider
  doc.moveTo(MARGIN, y).lineTo(W - MARGIN, y).strokeColor("#eeeeee").lineWidth(1).stroke();
  y += 20;

  // Amount box
  doc.rect(MARGIN, y, CONTENT_W, 80).fill("#f9f9f9");
  doc
    .fillColor("#888888")
    .fontSize(10)
    .font("Helvetica")
    .text("AMOUNT PAID", MARGIN + 20, y + 14, { width: CONTENT_W - 40 });
  doc
    .fillColor("#1a1a1a")
    .fontSize(32)
    .font("Helvetica-Bold")
    .text(
      `${new Intl.NumberFormat("en-US").format(amount)} ${currency}`,
      MARGIN + 20,
      y + 30,
      { width: CONTENT_W - 40 }
    );

  y += 100;

  // Status badge
  const statusColor = status === "PAID" ? "#16a34a" : "#ca8a04";
  const statusBg = status === "PAID" ? "#dcfce7" : "#fef9c3";
  doc.rect(MARGIN, y, 70, 22).fill(statusBg);
  doc
    .fillColor(statusColor)
    .fontSize(10)
    .font("Helvetica-Bold")
    .text(status, MARGIN + 6, y + 6, { width: 58 });

  y += 36;

  // Details table
  const rows: [string, string][] = [
    ["Invoice", invoiceName],
    ["Customer", `${firstName} ${lastName}`],
    [
      "Date",
      new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(
        statusDate || createdAt
      ),
    ],
  ];
  if (description) rows.push(["Description", description]);

  for (const [label, value] of rows) {
    doc.fillColor("#888888").fontSize(10).font("Helvetica").text(label, MARGIN, y, { width: 160 });
    doc
      .fillColor("#1a1a1a")
      .fontSize(10)
      .font("Helvetica")
      .text(value, MARGIN + 170, y, { width: CONTENT_W - 170 });
    y += 22;
  }

  y += 10;
  doc.moveTo(MARGIN, y).lineTo(W - MARGIN, y).strokeColor("#eeeeee").lineWidth(1).stroke();
  y += 20;

  // Footer
  doc
    .fillColor("#aaaaaa")
    .fontSize(9)
    .font("Helvetica")
    .text(
      "Thank you for choosing Brave New Mongolia Tours. If you have any questions, please contact us.",
      MARGIN,
      y,
      { width: CONTENT_W }
    );

  doc.end();
  return stream;
}
