"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Camera,
  Upload,
  RefreshCw,
  Crop,
  Check,
  RotateCw,
  Trash2,
  ArrowRight,
  ArrowLeft,
  FileText,
  Download,
  Send,
  Sliders,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import {
  Point,
  Quad,
  ScanFilter,
  getDefaultQuad,
  warpPerspective,
  applyDocumentFilter,
  rotateCanvas,
  canvasToBlob,
} from "@/lib/scanner/imageProcessing";
import {
  generatePdfFromScannedPages,
  ScanPage,
  GeneratedPdfResult,
} from "@/lib/scanner/pdfGenerator";

type ScanStep = "CAMERA" | "CROP" | "FILTER" | "REVIEW" | "COMPLETED";

export function ScannerClient() {
  const router = useRouter();

  // Current workflow step
  const [step, setStep] = useState<ScanStep>("CAMERA");

  // Camera stream state
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Raw captured image canvas
  const [capturedCanvas, setCapturedCanvas] = useState<HTMLCanvasElement | null>(null);

  // Crop / Quad state
  const cropCanvasRef = useRef<HTMLCanvasElement>(null);
  const [cropQuad, setCropQuad] = useState<Quad | null>(null);
  const [draggingPoint, setDraggingPoint] = useState<keyof Quad | null>(null);

  // Rectified / Filter state
  const [warpedCanvas, setWarpedCanvas] = useState<HTMLCanvasElement | null>(null);
  const [previewCanvas, setPreviewCanvas] = useState<HTMLCanvasElement | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<ScanFilter>("BW_DOCUMENT");
  const [currentRotation, setCurrentRotation] = useState<number>(0);

  // Completed pages collection
  const [pages, setPages] = useState<ScanPage[]>([]);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfResult, setPdfResult] = useState<GeneratedPdfResult | null>(null);

  // Start / stop camera
  const startCamera = async (facing: "environment" | "user" = cameraFacing) => {
    stopCamera();
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.warn("Camera start error:", err);
      setCameraError(
        "Accès à la caméra refusé ou non disponible. Vous pouvez importer une photo depuis votre galerie."
      );
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (step === "CAMERA") {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [step, cameraFacing]);

  // Capture frame from video stream
  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCapturedCanvas(canvas);

    // Initialize default quadrilateral corners with 8% inset
    const initialQuad = getDefaultQuad(canvas.width, canvas.height, 0.08);
    setCropQuad(initialQuad);
    setStep("CROP");
  };

  // Upload image fallback from gallery / disk
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          setCapturedCanvas(canvas);
          const initialQuad = getDefaultQuad(canvas.width, canvas.height, 0.08);
          setCropQuad(initialQuad);
          setStep("CROP");
        }
      };
      img.src = URL.createObjectURL(file);
    }
  };

  // Draw interactive crop overlay
  useEffect(() => {
    if (step !== "CROP" || !capturedCanvas || !cropCanvasRef.current || !cropQuad) return;

    const canvas = cropCanvasRef.current;
    canvas.width = capturedCanvas.width;
    canvas.height = capturedCanvas.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Draw base image
    ctx.drawImage(capturedCanvas, 0, 0);

    // Draw darkened backdrop outside quad
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(canvas.width, 0);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.lineTo(0, canvas.height);
    ctx.closePath();

    ctx.moveTo(cropQuad.topLeft.x, cropQuad.topLeft.y);
    ctx.lineTo(cropQuad.topRight.x, cropQuad.topRight.y);
    ctx.lineTo(cropQuad.bottomRight.x, cropQuad.bottomRight.y);
    ctx.lineTo(cropQuad.bottomLeft.x, cropQuad.bottomLeft.y);
    ctx.closePath();
    ctx.fill("evenodd");

    // Draw quadrilateral boundary
    ctx.strokeStyle = "#0284c7"; // primary blue
    ctx.lineWidth = Math.max(3, Math.round(canvas.width / 400));
    ctx.beginPath();
    ctx.moveTo(cropQuad.topLeft.x, cropQuad.topLeft.y);
    ctx.lineTo(cropQuad.topRight.x, cropQuad.topRight.y);
    ctx.lineTo(cropQuad.bottomRight.x, cropQuad.bottomRight.y);
    ctx.lineTo(cropQuad.bottomLeft.x, cropQuad.bottomLeft.y);
    ctx.closePath();
    ctx.stroke();

    // Draw 4 corner handles
    const handleRadius = Math.max(16, Math.round(canvas.width / 70));
    const points: Array<{ key: keyof Quad; pt: Point }> = [
      { key: "topLeft", pt: cropQuad.topLeft },
      { key: "topRight", pt: cropQuad.topRight },
      { key: "bottomRight", pt: cropQuad.bottomRight },
      { key: "bottomLeft", pt: cropQuad.bottomLeft },
    ];

    points.forEach(({ pt }) => {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, handleRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner dot
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, handleRadius / 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [step, capturedCanvas, cropQuad]);

  // Touch and drag coordinates for corner handles
  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent): Point | null => {
    if (!cropCanvasRef.current || !capturedCanvas) return null;
    const canvas = cropCanvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (!cropQuad || !capturedCanvas) return;
    const pt = getCanvasCoords(e);
    if (!pt) return;

    const threshold = Math.max(40, capturedCanvas.width / 25);
    const keys: Array<keyof Quad> = ["topLeft", "topRight", "bottomRight", "bottomLeft"];

    for (const key of keys) {
      const corner = cropQuad[key];
      const dist = Math.hypot(corner.x - pt.x, corner.y - pt.y);
      if (dist < threshold) {
        setDraggingPoint(key);
        return;
      }
    }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!draggingPoint || !cropQuad || !capturedCanvas) return;
    const pt = getCanvasCoords(e);
    if (!pt) return;

    // Constrain within canvas boundaries
    const clampedX = Math.max(0, Math.min(capturedCanvas.width, pt.x));
    const clampedY = Math.max(0, Math.min(capturedCanvas.height, pt.y));

    setCropQuad((prev) => (prev ? { ...prev, [draggingPoint]: { x: clampedX, y: clampedY } } : null));
  };

  const handlePointerUp = () => {
    setDraggingPoint(null);
  };

  // Confirm crop and warp perspective
  const handleConfirmCrop = () => {
    if (!capturedCanvas || !cropQuad) return;

    // Apply 4-point homography transform
    const warped = warpPerspective(capturedCanvas, cropQuad);
    setWarpedCanvas(warped);
    setCurrentRotation(0);
    setSelectedFilter("BW_DOCUMENT");

    // Generate initial filtered preview
    updateFilterPreview(warped, "BW_DOCUMENT", 0);
    setStep("FILTER");
  };

  // Update preview canvas with filter and rotation
  const updateFilterPreview = (baseCanvas: HTMLCanvasElement, filter: ScanFilter, rotation: number) => {
    // 1. Copy base warped canvas
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = baseCanvas.width;
    tempCanvas.height = baseCanvas.height;
    const ctx = tempCanvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(baseCanvas, 0, 0);

    // 2. Apply filter
    const filtered = applyDocumentFilter(tempCanvas, filter);

    // 3. Apply rotation if any
    const finalCanvas = rotateCanvas(filtered, rotation);
    setPreviewCanvas(finalCanvas);
  };

  const handleFilterChange = (filter: ScanFilter) => {
    setSelectedFilter(filter);
    if (warpedCanvas) {
      updateFilterPreview(warpedCanvas, filter, currentRotation);
    }
  };

  const handleRotate = () => {
    const nextRotation = (currentRotation + 90) % 360;
    setCurrentRotation(nextRotation);
    if (warpedCanvas) {
      updateFilterPreview(warpedCanvas, selectedFilter, nextRotation);
    }
  };

  // Save current page into pages collection
  const handleSavePage = () => {
    if (!previewCanvas) return;

    const newPage: ScanPage = {
      id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      canvas: previewCanvas,
      rotation: currentRotation,
    };

    setPages((prev) => [...prev, newPage]);
    setStep("REVIEW");
  };

  // Reorder / delete pages
  const handleMovePage = (index: number, direction: "prev" | "next") => {
    setPages((prev) => {
      const copy = [...prev];
      const targetIndex = direction === "prev" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= copy.length) return prev;
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const handleDeletePage = (index: number) => {
    setPages((prev) => prev.filter((_, i) => i !== index));
  };

  // Compile final PDF
  const handleCompilePdf = async () => {
    if (pages.length === 0) return;
    setGeneratingPdf(true);
    try {
      const result = await generatePdfFromScannedPages(pages);
      setPdfResult(result);
      setStep("COMPLETED");
    } catch (err: any) {
      alert("Erreur lors de la génération du PDF : " + (err.message || err));
    } finally {
      setGeneratingPdf(false);
    }
  };

  // Download PDF locally
  const handleDownloadPdf = () => {
    if (!pdfResult) return;
    const url = URL.createObjectURL(pdfResult.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `document_numerise_bibliotonik_${new Date().toISOString().slice(0, 10)}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Forward to Deposit Wizard with pre-attached PDF
  const handleForwardToDeposit = () => {
    if (!pdfResult) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      try {
        sessionStorage.setItem("btk_scanned_pdf", reader.result as string);
        sessionStorage.setItem(
          "btk_scanned_pdf_name",
          `numerisation_${new Date().toISOString().slice(0, 10)}.pdf`
        );
        router.push("/depot?from=scanner");
      } catch {
        alert(
          "Le fichier est prêt mais trop volumineux pour la mémoire de session. Veuillez le télécharger directement puis le sélectionner dans le formulaire de dépôt."
        );
        handleDownloadPdf();
        router.push("/depot");
      }
    };
    reader.readAsDataURL(pdfResult.blob);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Step Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 flex items-center gap-2">
            <Camera className="w-6 h-6 text-primary-700" />
            Numérisation mobile de documents
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Numérisez vos mémoires, thèses et archives directement depuis votre smartphone.
          </p>
        </div>

        {pages.length > 0 && step !== "COMPLETED" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStep("REVIEW")}
            className="text-xs flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-primary-700" />
            {pages.length} page{pages.length > 1 ? "s" : ""}
          </Button>
        )}
      </div>

      {/* STEP 1: CAMERA LIVE FEED & CAPTURE */}
      {step === "CAMERA" && (
        <div className="space-y-4">
          <div className="relative bg-black rounded-2xl overflow-hidden aspect-[3/4] sm:aspect-[4/3] flex items-center justify-center shadow-inner">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />

            {/* Viewfinder rectangular guide */}
            <div className="absolute inset-8 sm:inset-12 border-2 border-dashed border-white/60 rounded-xl pointer-events-none flex items-center justify-center">
              <span className="text-[11px] font-medium text-white/80 bg-black/40 px-3 py-1 rounded-full backdrop-blur-xs">
                Cadrez la page dans le rectangle
              </span>
            </div>

            {/* Camera Switch button (front/back) */}
            <button
              type="button"
              onClick={() =>
                setCameraFacing((prev) => (prev === "environment" ? "user" : "environment"))
              }
              className="absolute top-4 right-4 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/70 backdrop-blur-xs transition-colors"
              title="Changer de caméra"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>

          {cameraError && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Capture Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleCapturePhoto}
              disabled={!cameraActive}
              className="w-18 h-18 rounded-full border-4 border-white bg-primary-700 shadow-lg flex items-center justify-center text-white hover:bg-primary-800 active:scale-95 transition-all disabled:opacity-40"
              title="Prendre la photo"
            >
              <div className="w-12 h-12 rounded-full border-2 border-white/50 bg-primary-600" />
            </button>

            <div className="text-center sm:text-left">
              <label className="text-xs text-primary-700 font-semibold cursor-pointer underline flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                Importer depuis la galerie
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: CORNER ADJUSTMENT & PERSPECTIVE WARP */}
      {step === "CROP" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-800 flex items-center gap-1.5">
              <Crop className="w-4 h-4 text-primary-700" />
              Ajustez les 4 coins du document
            </span>
            <button
              onClick={() => {
                if (capturedCanvas) {
                  setCropQuad(getDefaultQuad(capturedCanvas.width, capturedCanvas.height, 0.08));
                }
              }}
              className="text-primary-700 underline font-medium"
            >
              Réinitialiser
            </button>
          </div>

          <div className="relative bg-slate-900 rounded-xl overflow-hidden touch-none select-none">
            <canvas
              ref={cropCanvasRef}
              onMouseDown={handlePointerDown}
              onMouseMove={handlePointerMove}
              onMouseUp={handlePointerUp}
              onTouchStart={handlePointerDown}
              onTouchMove={handlePointerMove}
              onTouchEnd={handlePointerUp}
              className="w-full h-auto max-h-[70vh] object-contain mx-auto cursor-crosshair"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep("CAMERA")}
              className="text-xs"
            >
              Reprendre la photo
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmCrop}
              className="text-xs flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Valider le cadrage
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: CONTRAST FILTER & ROTATION */}
      {step === "FILTER" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-800 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-primary-700" />
              Traitement & Clarté du document
            </span>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRotate}
              className="text-xs flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Pivoter 90°
            </Button>
          </div>

          {/* Rendered Preview */}
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-3 flex items-center justify-center min-h-[340px]">
            {previewCanvas && (
              <img
                src={previewCanvas.toDataURL("image/jpeg", 0.9)}
                alt="Aperçu page"
                className="max-h-[60vh] w-auto rounded shadow-sm"
              />
            )}
          </div>

          {/* Filter options */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleFilterChange("BW_DOCUMENT")}
              className={`p-2.5 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                selectedFilter === "BW_DOCUMENT"
                  ? "border-primary-700 bg-primary-50 text-primary-900 ring-1 ring-primary-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Sparkles className="w-4 h-4 text-primary-700" />
              <span>Document Net (N&B)</span>
            </button>

            <button
              type="button"
              onClick={() => handleFilterChange("GRAYSCALE")}
              className={`p-2.5 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                selectedFilter === "GRAYSCALE"
                  ? "border-primary-700 bg-primary-50 text-primary-900 ring-1 ring-primary-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>Niveaux de gris</span>
            </button>

            <button
              type="button"
              onClick={() => handleFilterChange("COLOR")}
              className={`p-2.5 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                selectedFilter === "COLOR"
                  ? "border-primary-700 bg-primary-50 text-primary-900 ring-1 ring-primary-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>Couleur originale</span>
            </button>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep("CROP")}
              className="text-xs"
            >
              Modifier le cadrage
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handleSavePage}
              className="text-xs flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Ajouter cette page
            </Button>
          </div>
        </div>
      )}

      {/* STEP 4: REVIEW PAGES & REORDER */}
      {step === "REVIEW" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Pages numérisées ({pages.length})
            </h2>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep("CAMERA")}
              className="text-xs flex items-center gap-1"
            >
              <Camera className="w-3.5 h-3.5 text-primary-700" />
              Ajouter une page
            </Button>
          </div>

          {/* Grid of scanned pages */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {pages.map((page, idx) => (
              <div
                key={page.id}
                className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs space-y-2 relative group"
              >
                <div className="aspect-[1/1.414] bg-slate-100 rounded overflow-hidden flex items-center justify-center">
                  <img
                    src={page.canvas.toDataURL("image/jpeg", 0.7)}
                    alt={`Page ${idx + 1}`}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Page {idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMovePage(idx, "prev")}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                      title="Déplacer avant"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === pages.length - 1}
                      onClick={() => handleMovePage(idx, "next")}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20"
                      title="Déplacer après"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePage(idx)}
                      className="p-1 text-red-500 hover:text-red-700 ml-1"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep("CAMERA")}
              className="text-xs w-full sm:w-auto"
            >
              + Numériser une autre page
            </Button>

            <Button
              variant="primary"
              size="sm"
              disabled={pages.length === 0 || generatingPdf}
              onClick={handleCompilePdf}
              className="text-xs w-full sm:w-auto flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              {generatingPdf
                ? "Génération du PDF..."
                : `Finaliser et compiler le PDF (${pages.length} page${pages.length > 1 ? "s" : ""})`}
            </Button>
          </div>
        </div>
      )}

      {/* STEP 5: COMPLETED PDF & DIRECT DEPOSIT FORWARDING */}
      {step === "COMPLETED" && pdfResult && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-serif font-bold text-slate-900">
              Votre document est prêt !
            </h2>
            <p className="text-sm text-slate-600">
              {pdfResult.pageCount} page{pdfResult.pageCount > 1 ? "s" : ""} numérisée
              {pdfResult.pageCount > 1 ? "s" : ""} avec succès — Poids :{" "}
              <strong className="text-slate-900">
                {(pdfResult.sizeBytes / (1024 * 1024)).toFixed(2)} Mo
              </strong>
            </p>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl max-w-md mx-auto text-xs text-slate-600 leading-relaxed text-left space-y-2">
            <p className="font-semibold text-slate-800">Deux options s&apos;offrent à vous :</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <strong>Déposer directement sur BiblioTonik :</strong> Transfère automatiquement ce PDF vers le formulaire de dépôt où le moteur OCR et antivirus prendront le relais.
              </li>
              <li>
                <strong>Télécharger sur votre appareil :</strong> Conservez une copie locale pour vos archives personnelles ou vos cours.
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Button
              variant="outline"
              onClick={handleDownloadPdf}
              className="w-full sm:w-auto flex items-center justify-center gap-2 text-xs"
            >
              <Download className="w-4 h-4" />
              Télécharger le PDF
            </Button>

            <Button
              variant="primary"
              onClick={handleForwardToDeposit}
              className="w-full sm:w-auto flex items-center justify-center gap-2 text-xs bg-primary-800 hover:bg-primary-900"
            >
              <Send className="w-4 h-4" />
              Déposer sur BiblioTonik
            </Button>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setPages([]);
                setPdfResult(null);
                setStep("CAMERA");
              }}
              className="text-xs text-slate-500 hover:text-slate-800 underline"
            >
              Numériser un nouveau document
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
