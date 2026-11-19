import { PDFDocument } from "pdf-lib";
import { canvasToBlob } from "./imageProcessing";

export interface ScanPage {
  id: string;
  canvas: HTMLCanvasElement;
  rotation: number;
}

export interface GeneratedPdfResult {
  pdfBytes: Uint8Array;
  blob: Blob;
  sizeBytes: number;
  pageCount: number;
}

/**
 * Compiles a sequence of scanned Canvas pages into a single compliant PDF.
 * Uses pdf-lib in-browser without server roundtrips.
 */
export async function generatePdfFromScannedPages(pages: ScanPage[]): Promise<GeneratedPdfResult> {
  if (pages.length === 0) {
    throw new Error("Aucune page à compiler dans le document.");
  }

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle("Document Numérisé — BiblioTonik");
  pdfDoc.setCreator("BiblioTonik Mobile Scanner");
  pdfDoc.setProducer("pdf-lib");

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    // Convert canvas to JPEG blob (quality 0.85 balances text sharpness with low payload)
    const blob = await canvasToBlob(page.canvas, "image/jpeg", 0.85);
    const arrayBuffer = await blob.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Embed JPEG into PDF
    const embeddedImg = await pdfDoc.embedJpg(uint8Array);

    // Standard A4 dimensions in points: 595.28 x 841.89
    // Fit image inside A4 preserving aspect ratio
    const imgWidth = embeddedImg.width;
    const imgHeight = embeddedImg.height;

    // Use image's natural dimensions or scale to standard A4
    const pdfPage = pdfDoc.addPage([imgWidth, imgHeight]);
    pdfPage.drawImage(embeddedImg, {
      x: 0,
      y: 0,
      width: imgWidth,
      height: imgHeight,
    });
  }

  const pdfBytes = await pdfDoc.save();
  const pdfBlob = new Blob([new Uint8Array(pdfBytes) as any], { type: "application/pdf" });

  return {
    pdfBytes,
    blob: pdfBlob,
    sizeBytes: pdfBytes.length,
    pageCount: pages.length,
  };
}
