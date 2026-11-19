import { describe, it, expect } from "vitest";
import {
  getDefaultQuad,
  distance,
  Quad,
  Point,
} from "@/lib/scanner/imageProcessing";
import { PDFDocument } from "pdf-lib";

describe("Smartphone Scanner & Image Processing (EF-26)", () => {
  it("should calculate correct default quad corners based on dimensions and margin", () => {
    const width = 1000;
    const height = 1400;
    const margin = 0.1; // 10%

    const quad = getDefaultQuad(width, height, margin);

    expect(quad.topLeft).toEqual({ x: 100, y: 140 });
    expect(quad.topRight).toEqual({ x: 900, y: 140 });
    expect(quad.bottomRight).toEqual({ x: 900, y: 1260 });
    expect(quad.bottomLeft).toEqual({ x: 100, y: 1260 });
  });

  it("should accurately compute Euclidean distance between points", () => {
    const p1: Point = { x: 0, y: 0 };
    const p2: Point = { x: 3, y: 4 };

    expect(distance(p1, p2)).toBe(5);
  });

  it("should verify non-degenerate quad geometry", () => {
    const quad: Quad = {
      topLeft: { x: 50, y: 50 },
      topRight: { x: 950, y: 60 },
      bottomRight: { x: 930, y: 1350 },
      bottomLeft: { x: 60, y: 1340 },
    };

    const topWidth = distance(quad.topLeft, quad.topRight);
    const bottomWidth = distance(quad.bottomLeft, quad.bottomRight);
    const leftHeight = distance(quad.topLeft, quad.bottomLeft);
    const rightHeight = distance(quad.topRight, quad.bottomRight);

    expect(topWidth).toBeGreaterThan(800);
    expect(bottomWidth).toBeGreaterThan(800);
    expect(leftHeight).toBeGreaterThan(1200);
    expect(rightHeight).toBeGreaterThan(1200);
  });

  it("should assemble a multi-page PDF document without server dependencies using pdf-lib", async () => {
    const pdfDoc = await PDFDocument.create();
    pdfDoc.setTitle("Test Scan Multi-Pages");

    // Add 3 test pages
    const page1 = pdfDoc.addPage([595, 842]);
    page1.drawText("Page 1 - Numérisation BiblioTonik", { x: 50, y: 800 });

    const page2 = pdfDoc.addPage([595, 842]);
    page2.drawText("Page 2 - Thèse de Doctorat", { x: 50, y: 800 });

    const page3 = pdfDoc.addPage([595, 842]);
    page3.drawText("Page 3 - Annexes et Graphiques", { x: 50, y: 800 });

    const pdfBytes = await pdfDoc.save();
    expect(pdfBytes).toBeInstanceOf(Uint8Array);
    expect(pdfBytes.length).toBeGreaterThan(500);

    // Verify PDF header %PDF-
    const header = String.fromCharCode(...pdfBytes.slice(0, 5));
    expect(header).toBe("%PDF-");
  });
});
