import { describe, it, expect } from "vitest";
import { PDFDocument, rgb } from "pdf-lib";
import { pdfProcessorService } from "@/lib/services/processor/pdfDerivatives";

describe("PDF Processing Pipeline & Derivatives", () => {
  it("should process a sample PDF and generate all 5 derivatives intact", async () => {
    // 1. Create a 2-page test PDF in memory using pure JS pdf-lib
    const pdfDoc = await PDFDocument.create();
    const page1 = pdfDoc.addPage([595, 842]); // A4
    page1.drawText("BiblioTonik - Preservation et Diffusion du Savoir", {
      x: 50,
      y: 800,
      size: 18,
      color: rgb(0.1, 0.23, 0.34),
    });
    page1.drawText("Page 1: Memoire de recherche universitaire.", {
      x: 50,
      y: 750,
      size: 12,
      color: rgb(0.2, 0.2, 0.2),
    });

    const page2 = pdfDoc.addPage([595, 842]);
    page2.drawText("Page 2: Conclusions et perspectives bibliographiques.", {
      x: 50,
      y: 800,
      size: 12,
      color: rgb(0.2, 0.2, 0.2),
    });

    const masterBytes = await pdfDoc.save();
    const masterBuffer = Buffer.from(masterBytes);
    const initialMasterSha = pdfProcessorService.constructor.prototype.constructor.computeSha256
      ? pdfProcessorService.constructor.prototype.constructor.computeSha256(masterBuffer)
      : require("crypto").createHash("sha256").update(masterBuffer).digest("hex");

    // 2. Run pipeline
    const outputs = await pdfProcessorService.processPdf(masterBuffer, ["fra"]);

    // Master immutability check
    const postProcessingMasterSha = require("crypto").createHash("sha256").update(masterBuffer).digest("hex");
    expect(postProcessingMasterSha).toBe(initialMasterSha);

    // Page count validation
    expect(outputs.pageCount).toBe(2);

    // Verify PDF/A derivative
    expect(outputs.pdfa.role).toBe("ARCHIVE_PDFA");
    expect(outputs.pdfa.mimeType).toBe("application/pdf");
    expect(outputs.pdfa.sha256).toBeDefined();
    expect(outputs.pdfa.sizeBytes).toBeGreaterThan(0);

    // Verify Reading derivative
    expect(outputs.reading.role).toBe("READING");
    expect(outputs.reading.mimeType).toBe("application/pdf");
    expect(outputs.reading.sha256).toBeDefined();

    // Verify Mobile derivative
    expect(outputs.mobile.role).toBe("MOBILE");
    expect(outputs.mobile.mimeType).toBe("application/pdf");
    expect(outputs.mobile.sha256).toBeDefined();

    // Verify WebP covers
    expect(outputs.coverSm.role).toBe("COVER_SM");
    expect(outputs.coverSm.mimeType).toBe("image/webp");
    expect(outputs.coverSm.sha256).toBeDefined();

    expect(outputs.coverLg.role).toBe("COVER_LG");
    expect(outputs.coverLg.mimeType).toBe("image/webp");
    expect(outputs.coverLg.sha256).toBeDefined();

    // Verify OCR Text derivative
    expect(outputs.ocrText.role).toBe("OCR_TEXT");
    expect(outputs.ocrText.mimeType).toBe("text/plain");
    expect(outputs.ocrText.sizeBytes).toBeGreaterThan(0);
  });
});
