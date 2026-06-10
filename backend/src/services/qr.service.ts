import PDFDocument from "pdfkit";
import QRCode from "qrcode";

export const qrPngBuffer = async (url: string) => QRCode.toBuffer(url, { width: 900, margin: 2 });

export const qrDataUrl = async (url: string) => QRCode.toDataURL(url, { width: 900, margin: 2 });

export const qrStickerPdf = async (url: string, title: string, subtitle: string) => {
  const qr = await qrPngBuffer(url);
  const doc = new PDFDocument({ size: "A6", margin: 24 });
  const chunks: Buffer[] = [];

  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  doc.fontSize(14).font("Helvetica-Bold").text("Dynamic Vehicle QR", { align: "center" });
  doc.moveDown(0.5);
  doc.image(qr, 42, 58, { width: 210, height: 210 });
  doc.moveDown(13);
  doc.fontSize(12).text(title, { align: "center" });
  doc.fontSize(9).fillColor("#4b5563").text(subtitle, { align: "center" });
  doc.fontSize(7).fillColor("#111827").text("Scan for current vehicle and driver details", {
    align: "center"
  });
  doc.end();

  return new Promise<Buffer>((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });
};
