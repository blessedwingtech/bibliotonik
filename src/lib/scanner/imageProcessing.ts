export interface Point {
  x: number;
  y: number;
}

export interface Quad {
  topLeft: Point;
  topRight: Point;
  bottomRight: Point;
  bottomLeft: Point;
}

export type ScanFilter = "COLOR" | "GRAYSCALE" | "BW_DOCUMENT";

/**
 * Calculates default crop quadrilateral (with margin) or edge detection bounds.
 */
export function getDefaultQuad(width: number, height: number, marginPercent: number = 0.08): Quad {
  const mx = width * marginPercent;
  const my = height * marginPercent;
  return {
    topLeft: { x: mx, y: my },
    topRight: { x: width - mx, y: my },
    bottomRight: { x: width - mx, y: height - my },
    bottomLeft: { x: mx, y: height - my },
  };
}

/**
 * Calculates Euclidean distance between two points.
 */
export function distance(p1: Point, p2: Point): number {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}

/**
 * Solves an 8x8 linear system using Gaussian elimination to find the 3x3 homography matrix.
 * Maps destination rectangle [0,0, W,0, W,H, 0,H] -> source quad [topLeft, topRight, bottomRight, bottomLeft].
 */
function getInverseHomographyMatrix(dstWidth: number, dstHeight: number, srcQuad: Quad): number[] {
  const dstPts: Point[] = [
    { x: 0, y: 0 },
    { x: dstWidth, y: 0 },
    { x: dstWidth, y: dstHeight },
    { x: 0, y: dstHeight },
  ];

  const srcPts: Point[] = [
    srcQuad.topLeft,
    srcQuad.topRight,
    srcQuad.bottomRight,
    srcQuad.bottomLeft,
  ];

  // System A * h = b
  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const dx = dstPts[i].x;
    const dy = dstPts[i].y;
    const sx = srcPts[i].x;
    const sy = srcPts[i].y;

    A.push([dx, dy, 1, 0, 0, 0, -dx * sx, -dy * sx]);
    b.push(sx);

    A.push([0, 0, 0, dx, dy, 1, -dx * sy, -dy * sy]);
    b.push(sy);
  }

  // Gaussian elimination
  const n = 8;
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) {
        maxRow = k;
      }
    }

    const tempA = A[i];
    A[i] = A[maxRow];
    A[maxRow] = tempA;

    const tempB = b[i];
    b[i] = b[maxRow];
    b[maxRow] = tempB;

    if (Math.abs(A[i][i]) < 1e-10) continue;

    for (let k = i + 1; k < n; k++) {
      const factor = A[k][i] / A[i][i];
      b[k] -= factor * b[i];
      for (let j = i; j < n; j++) {
        A[k][j] -= factor * A[i][j];
      }
    }
  }

  // Back-substitution
  const h = new Array(8).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = b[i];
    for (let j = i + 1; j < n; j++) {
      sum -= A[i][j] * h[j];
    }
    h[i] = sum / A[i][i];
  }

  return [...h, 1];
}

/**
 * Warps a quadrilateral region from sourceCanvas to a flat rectangular target canvas using bilinear interpolation.
 */
export function warpPerspective(
  sourceCanvas: HTMLCanvasElement,
  quad: Quad,
  targetWidth?: number,
  targetHeight?: number
): HTMLCanvasElement {
  // Compute aspect ratio from quad edge lengths if target dimensions are not provided
  const topDist = distance(quad.topLeft, quad.topRight);
  const bottomDist = distance(quad.bottomLeft, quad.bottomRight);
  const avgWidth = Math.max(topDist, bottomDist);

  const leftDist = distance(quad.topLeft, quad.bottomLeft);
  const rightDist = distance(quad.topRight, quad.bottomRight);
  const avgHeight = Math.max(leftDist, rightDist);

  // Standard A4 aspect ratio is ~1:1.414. Maintain realistic dimensions:
  const dstW = Math.round(targetWidth || Math.min(2000, Math.max(800, avgWidth)));
  const dstH = Math.round(targetHeight || Math.min(2828, Math.max(1131, avgHeight)));

  const outputCanvas = document.createElement("canvas");
  outputCanvas.width = dstW;
  outputCanvas.height = dstH;

  const outCtx = outputCanvas.getContext("2d");
  const srcCtx = sourceCanvas.getContext("2d");
  if (!outCtx || !srcCtx) return outputCanvas;

  const srcImgData = srcCtx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
  const srcData = srcImgData.data;
  const srcW = sourceCanvas.width;
  const srcH = sourceCanvas.height;

  const outImgData = outCtx.createImageData(dstW, dstH);
  const outData = outImgData.data;
  const outData32 = new Uint32Array(outData.buffer);

  const H = getInverseHomographyMatrix(dstW, dstH, quad);
  const [h0, h1, h2, h3, h4, h5, h6, h7, h8] = H;

  for (let y = 0; y < dstH; y++) {
    const yOffset = y * dstW;
    for (let x = 0; x < dstW; x++) {
      const z = h6 * x + h7 * y + h8;
      const sx = (h0 * x + h1 * y + h2) / z;
      const sy = (h3 * x + h4 * y + h5) / z;

      if (sx >= 0 && sx < srcW - 1 && sy >= 0 && sy < srcH - 1) {
        // Bilinear interpolation
        const x0 = Math.floor(sx);
        const x1 = x0 + 1;
        const y0 = Math.floor(sy);
        const y1 = y0 + 1;

        const wx1 = sx - x0;
        const wx0 = 1 - wx1;
        const wy1 = sy - y0;
        const wy0 = 1 - wy1;

        const idx00 = (y0 * srcW + x0) * 4;
        const idx10 = (y0 * srcW + x1) * 4;
        const idx01 = (y1 * srcW + x0) * 4;
        const idx11 = (y1 * srcW + x1) * 4;

        const r =
          wy0 * (wx0 * srcData[idx00] + wx1 * srcData[idx10]) +
          wy1 * (wx0 * srcData[idx01] + wx1 * srcData[idx11]);
        const g =
          wy0 * (wx0 * srcData[idx00 + 1] + wx1 * srcData[idx10 + 1]) +
          wy1 * (wx0 * srcData[idx01 + 1] + wx1 * srcData[idx11 + 1]);
        const b =
          wy0 * (wx0 * srcData[idx00 + 2] + wx1 * srcData[idx10 + 2]) +
          wy1 * (wx0 * srcData[idx01 + 2] + wx1 * srcData[idx11 + 2]);

        const outIdx = (yOffset + x) * 4;
        outData[outIdx] = r;
        outData[outIdx + 1] = g;
        outData[outIdx + 2] = b;
        outData[outIdx + 3] = 255;
      }
    }
  }

  outCtx.putImageData(outImgData, 0, 0);
  return outputCanvas;
}

/**
 * Enhances contrast, converts to grayscale, or binarizes document text.
 */
export function applyDocumentFilter(canvas: HTMLCanvasElement, filter: ScanFilter): HTMLCanvasElement {
  if (filter === "COLOR") {
    // Enhance contrast and color saturation slightly for readability
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;

    // Linear contrast stretch
    for (let i = 0; i < d.length; i += 4) {
      d[i] = Math.min(255, Math.max(0, (d[i] - 128) * 1.15 + 128 + 10));
      d[i + 1] = Math.min(255, Math.max(0, (d[i + 1] - 128) * 1.15 + 128 + 10));
      d[i + 2] = Math.min(255, Math.max(0, (d[i + 2] - 128) * 1.15 + 128 + 10));
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  const len = d.length;

  if (filter === "GRAYSCALE") {
    for (let i = 0; i < len; i += 4) {
      const gray = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      // Slight contrast boost
      const boosted = Math.min(255, Math.max(0, (gray - 128) * 1.2 + 128 + 12));
      d[i] = boosted;
      d[i + 1] = boosted;
      d[i + 2] = boosted;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  }

  if (filter === "BW_DOCUMENT") {
    // Adaptive Local Binarization (Bradley-Roth style local window thresholding)
    const w = canvas.width;
    const h = canvas.height;

    // 1. Compute grayscale buffer
    const grayBuf = new Uint8Array(w * h);
    for (let i = 0, j = 0; i < len; i += 4, j++) {
      grayBuf[j] = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
    }

    // 2. Integral image for fast O(1) box sum
    const integral = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      const yOffset = y * w;
      const prevYOffset = (y - 1) * w;
      for (let x = 0; x < w; x++) {
        rowSum += grayBuf[yOffset + x];
        integral[yOffset + x] = rowSum + (y > 0 ? integral[prevYOffset + x] : 0);
      }
    }

    // 3. Adaptive threshold comparison
    const s = Math.max(8, Math.round(w / 16)); // window radius
    const t = 0.14; // percentage threshold below mean

    for (let y = 0; y < h; y++) {
      const y1 = Math.max(0, y - s);
      const y2 = Math.min(h - 1, y + s);
      const yOffset = y * w;

      for (let x = 0; x < w; x++) {
        const x1 = Math.max(0, x - s);
        const x2 = Math.min(w - 1, x + s);
        const count = (x2 - x1 + 1) * (y2 - y1 + 1);

        const sum =
          integral[y2 * w + x2] -
          (y1 > 0 ? integral[(y1 - 1) * w + x2] : 0) -
          (x1 > 0 ? integral[y2 * w + (x1 - 1)] : 0) +
          (x1 > 0 && y1 > 0 ? integral[(y1 - 1) * w + (x1 - 1)] : 0);

        const currentVal = grayBuf[yOffset + x];
        const val = currentVal * count < sum * (1 - t) ? 0 : 255;

        const outIdx = (yOffset + x) * 4;
        d[outIdx] = val;
        d[outIdx + 1] = val;
        d[outIdx + 2] = val;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas;
  }

  return canvas;
}

/**
 * Rotates a canvas by 90, 180, or 270 degrees.
 */
export function rotateCanvas(sourceCanvas: HTMLCanvasElement, angleDegrees: number): HTMLCanvasElement {
  const normAngle = ((angleDegrees % 360) + 360) % 360;
  if (normAngle === 0) return sourceCanvas;

  const outputCanvas = document.createElement("canvas");
  const ctx = outputCanvas.getContext("2d");
  if (!ctx) return sourceCanvas;

  if (normAngle === 90 || normAngle === 270) {
    outputCanvas.width = sourceCanvas.height;
    outputCanvas.height = sourceCanvas.width;
  } else {
    outputCanvas.width = sourceCanvas.width;
    outputCanvas.height = sourceCanvas.height;
  }

  ctx.translate(outputCanvas.width / 2, outputCanvas.height / 2);
  ctx.rotate((normAngle * Math.PI) / 180);
  ctx.drawImage(sourceCanvas, -sourceCanvas.width / 2, -sourceCanvas.height / 2);

  return outputCanvas;
}

/**
 * Converts a Canvas to a Blob with promise API.
 */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string = "image/jpeg",
  quality: number = 0.88
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob failed"));
      },
      mimeType,
      quality
    );
  });
}
