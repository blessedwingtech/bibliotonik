"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Upload,
  FileCheck,
  Smartphone,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Lock,
  LogIn,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { SubmitOverlay } from "@/components/ui/SubmitOverlay";
import { useToast } from "@/components/ui/Toast";
import {
  LicenseCode,
  inferLicenseFromPermissions,
  getLicenseDetails,
} from "@/lib/licenses";

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const MAX_FILE_SIZE_LABEL = "50 Mo";

// ─── Auth Guard Banner ────────────────────────────────────────────────────────

function AuthGuardBanner({ callbackUrl }: { callbackUrl: string }) {
  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50 p-6 flex flex-col sm:flex-row items-center gap-5 shadow-sm">
      <div className="shrink-0 w-12 h-12 rounded-full bg-brand-900 flex items-center justify-center">
        <Lock className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 text-center sm:text-left">
        <p className="font-semibold text-slate-900 text-sm">
          Connexion requise pour déposer un document
        </p>
        <p className="text-xs text-slate-600 mt-1">
          Créez un compte gratuit ou connectez-vous. Votre progression sera
          sauvegardée et vous reviendrez ici directement après la connexion.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 shrink-0">
        <Link
          href={`/connexion?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-brand-900 text-white text-xs font-semibold hover:bg-brand-800 transition-colors"
        >
          <LogIn className="w-3.5 h-3.5" />
          Se connecter
        </Link>
        <Link
          href={`/inscription?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
        >
          Créer un compte
        </Link>
      </div>
    </div>
  );
}

// ─── Step Indicator ──────────────────────────────────────────────────────────

function StepBar({ current, total }: { current: number; total: number }) {
  const steps = [
    { n: 1, label: "Fichier" },
    { n: 2, label: "Description" },
    { n: 3, label: "Droits" },
    { n: 4, label: "Récapitulatif" },
  ];
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4 mt-6">
      {steps.map((s) => (
        <div
          key={s.n}
          className={`p-2.5 border-b-2 text-xs font-semibold transition-colors ${
            current === s.n
              ? "border-brand-900 text-brand-900"
              : current > s.n
                ? "border-emerald-600 text-emerald-800"
                : "border-slate-200 text-slate-400"
          }`}
        >
          {current > s.n ? (
            <span className="inline-flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              {s.label}
            </span>
          ) : (
            `${s.n}. ${s.label}`
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Field Error ──────────────────────────────────────────────────────────────

function FieldError({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <p className="flex items-center gap-1 text-xs text-rose-600 mt-1">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      {msg}
    </p>
  );
}

// ─── File Size Bar ────────────────────────────────────────────────────────────

function FileSizeBar({ sizeBytes }: { sizeBytes: number }) {
  const pct = Math.min((sizeBytes / MAX_FILE_SIZE) * 100, 100);
  const color = pct > 90 ? "bg-rose-500" : pct > 70 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>{(sizeBytes / 1024 / 1024).toFixed(2)} Mo</span>
        <span>max {MAX_FILE_SIZE_LABEL}</span>
      </div>
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DepositWizardPage() {
  const router = useRouter();
  const { data: session, status: authStatus } = useSession();
  const { error: toastError, success: toastSuccess, warning: toastWarning } = useToast();
  const isAuthenticated = authStatus === "authenticated";
  const authLoading = authStatus === "loading";

  // Wizard step
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: File
  const [file, setFile] = useState<File | null>(null);
  const [fileSha256, setFileSha256] = useState<string>("");
  const [isHashing, setIsHashing] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);

  // Step 2: Metadata
  const [title, setTitle] = useState<string>("");
  const [abstract, setAbstract] = useState<string>("");
  const [docType, setDocType] = useState<string>("THESIS_DISSERTATION");
  const [language, setLanguage] = useState<string>("fr");
  const [publicationYear, setPublicationYear] = useState<number>(new Date().getFullYear());
  const [discipline, setDiscipline] = useState<string>("");
  const [institutionName, setInstitutionName] = useState<string>("");
  const [defenseInstitution, setDefenseInstitution] = useState<string>("");
  const [hasInstitutionApproval, setHasInstitutionApproval] = useState<boolean>(false);
  const [isThirdPartyDeposit, setIsThirdPartyDeposit] = useState<boolean>(false);
  const [thirdPartyStatement, setThirdPartyStatement] = useState<string>("");

  // Step 2: field-level validation
  const [titleTouched, setTitleTouched] = useState(false);
  const [abstractTouched, setAbstractTouched] = useState(false);

  // Institutions
  const [availableInstitutions, setAvailableInstitutions] = useState<
    { id: string; name: string; acronym?: string | null }[]
  >([]);
  const [institutionsLoading, setInstitutionsLoading] = useState(false);
  const [isCustomInstitution, setIsCustomInstitution] = useState<boolean>(false);

  // Step 3: Rights & Licenses
  const [accessLevel, setAccessLevel] = useState<string>("OPEN_ACCESS");
  const [allowCommercial, setAllowCommercial] = useState<boolean>(true);
  const [derivativesOption, setDerivativesOption] = useState<"yes" | "no" | "share_alike">("yes");
  const [openForExternalReview, setOpenForExternalReview] = useState<boolean>(false);
  const [honorDeclarationAccepted, setHonorDeclarationAccepted] = useState<boolean>(false);

  // Submission
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [draftRestored, setDraftRestored] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<{
    permanentIdentifier: string;
    slug: string;
  } | null>(null);

  // License inference
  const deducedLicenseCode: LicenseCode = inferLicenseFromPermissions({
    allowCommercial,
    derivatives: derivativesOption,
  });
  const currentLicenseDetails = getLicenseDetails(deducedLicenseCode);

  // ── Load institutions ──────────────────────────────────────────────────────
  useEffect(() => {
    setInstitutionsLoading(true);
    fetch("/api/institutions")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.institutions && Array.isArray(data.institutions)) {
          setAvailableInstitutions(data.institutions);
        }
      })
      .catch(() => {})
      .finally(() => setInstitutionsLoading(false));
  }, []);

  // ── Restore draft from sessionStorage ─────────────────────────────────────
  useEffect(() => {
    try {
      const rawDraft = sessionStorage.getItem("btk_deposit_draft");
      if (rawDraft) {
        const d = JSON.parse(rawDraft);
        if (d.title) setTitle(d.title);
        if (d.abstract) setAbstract(d.abstract);
        if (d.docType) setDocType(d.docType);
        if (d.language) setLanguage(d.language);
        if (d.publicationYear) setPublicationYear(d.publicationYear);
        if (d.discipline) setDiscipline(d.discipline);
        if (d.institutionName) setInstitutionName(d.institutionName);
        if (d.defenseInstitution) setDefenseInstitution(d.defenseInstitution);
        if (d.isCustomInstitution !== undefined) setIsCustomInstitution(d.isCustomInstitution);
        if (d.accessLevel) setAccessLevel(d.accessLevel);
        if (d.allowCommercial !== undefined) setAllowCommercial(d.allowCommercial);
        if (d.derivativesOption) setDerivativesOption(d.derivativesOption);
        if (d.openForExternalReview !== undefined) setOpenForExternalReview(d.openForExternalReview);
        if (d.hasInstitutionApproval !== undefined) setHasInstitutionApproval(d.hasInstitutionApproval);
        if (d.isThirdPartyDeposit !== undefined) setIsThirdPartyDeposit(d.isThirdPartyDeposit);
        if (d.thirdPartyStatement) setThirdPartyStatement(d.thirdPartyStatement);

        if (d.title || d.abstract) {
          setDraftRestored(true);
        }
      }
    } catch {}
  }, []);

  // ── Auto-save draft on metadata changes ───────────────────────────────────
  useEffect(() => {
    if (!title && !abstract && !discipline && !institutionName) return;
    try {
      sessionStorage.setItem(
        "btk_deposit_draft",
        JSON.stringify({
          title,
          abstract,
          docType,
          language,
          publicationYear,
          discipline,
          institutionName,
          defenseInstitution,
          isCustomInstitution,
          accessLevel,
          allowCommercial,
          derivativesOption,
          openForExternalReview,
          hasInstitutionApproval,
          isThirdPartyDeposit,
          thirdPartyStatement,
        }),
      );
    } catch {}
  }, [
    title,
    abstract,
    docType,
    language,
    publicationYear,
    discipline,
    institutionName,
    defenseInstitution,
    isCustomInstitution,
    accessLevel,
    allowCommercial,
    derivativesOption,
    openForExternalReview,
    hasInstitutionApproval,
    isThirdPartyDeposit,
    thirdPartyStatement,
  ]);

  const clearDraft = () => {
    sessionStorage.removeItem("btk_deposit_draft");
    setTitle("");
    setAbstract("");
    setDiscipline("");
    setInstitutionName("");
    setDefenseInstitution("");
    setDraftRestored(false);
    toastSuccess("Brouillon effacé", "Le formulaire a été réinitialisé.");
  };
  useEffect(() => {
    try {
      const scannedDataUrl = sessionStorage.getItem("btk_scanned_pdf");
      const scannedName = sessionStorage.getItem("btk_scanned_pdf_name") || "document_numerise.pdf";
      if (scannedDataUrl) {
        sessionStorage.removeItem("btk_scanned_pdf");
        sessionStorage.removeItem("btk_scanned_pdf_name");
        fetch(scannedDataUrl)
          .then((r) => r.blob())
          .then((blob) => handleFileChange(new File([blob], scannedName, { type: "application/pdf" })))
          .catch(() => {});
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── File change handler ────────────────────────────────────────────────────
  const handleFileChange = useCallback(async (selectedFile: File) => {
    setFileError(null);
    setFileSha256("");

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setFileError("Seuls les fichiers PDF sont acceptés.");
      return;
    }
    if (selectedFile.size > MAX_FILE_SIZE) {
      setFileError(`Le fichier dépasse la limite de ${MAX_FILE_SIZE_LABEL}.`);
      return;
    }

    setFile(selectedFile);
    setIsHashing(true);

    try {
      const buffer = await selectedFile.arrayBuffer();
      const digestBuffer = await crypto.subtle.digest("SHA-256", buffer);
      const hashHex = Array.from(new Uint8Array(digestBuffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      setFileSha256(hashHex);
    } catch {
      setFileSha256("");
    } finally {
      setIsHashing(false);
    }
  }, []);

  // ── Step navigation with auth guard ───────────────────────────────────────
  const goToStep2 = () => {
    if (!isAuthenticated) {
      toastWarning(
        "Connexion requise",
        "Connectez-vous pour continuer le dépôt. Votre fichier reste sélectionné.",
      );
      return;
    }
    setCurrentStep(2);
  };

  // ── Submission ─────────────────────────────────────────────────────────────
  const handleFinalSubmit = async () => {
    if (!file) {
      toastError("Fichier manquant", "Veuillez joindre un fichier PDF valide.");
      return;
    }
    if (!honorDeclarationAccepted) {
      toastError("Déclaration requise", "Acceptez la déclaration sur l'honneur pour continuer.");
      return;
    }
    if (!isAuthenticated) {
      toastError("Non connecté", "Vous devez être connecté pour publier un document.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("abstract", abstract);
      formData.append("type", docType);
      formData.append("language", language);
      formData.append("publicationYear", publicationYear.toString());
      formData.append("accessLevel", accessLevel);
      formData.append("license", deducedLicenseCode);
      formData.append("institutionName", institutionName);
      formData.append("defenseInstitution", defenseInstitution);
      formData.append("hasInstitutionApproval", hasInstitutionApproval ? "true" : "false");
      formData.append("isThirdPartyDeposit", isThirdPartyDeposit ? "true" : "false");
      formData.append("thirdPartyStatement", thirdPartyStatement);
      formData.append("honorDeclarationAccepted", honorDeclarationAccepted ? "true" : "false");

      const res = await fetch("/api/documents/deposit", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        toastError(
          "Erreur lors du dépôt",
          data.error || "Une erreur inattendue est survenue.",
        );
      } else {
        sessionStorage.removeItem("btk_deposit_draft");
        toastSuccess("Document publié !", "Votre œuvre est désormais accessible sur BiblioTonik.");
        setSubmitSuccess({
          permanentIdentifier: data.permanentIdentifier,
          slug: data.slug,
        });
      }
    } catch {
      toastError("Erreur réseau", "Impossible de joindre le serveur. Vérifiez votre connexion.");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Current page URL for callbackUrl ──────────────────────────────────────
  const callbackUrl = "/depot";

  // ─── Success screen ────────────────────────────────────────────────────────
  if (submitSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Document déposé et publié avec succès !
        </h1>
        <p className="text-sm text-slate-600">
          Votre œuvre a été enregistrée de façon pérenne sous l&apos;identifiant permanent :
        </p>
        <div className="p-3 bg-paper-100 rounded border border-paper-300 font-mono text-base font-semibold text-brand-900 select-all">
          {submitSuccess.permanentIdentifier}
        </div>
        <p className="text-xs text-slate-500 max-w-lg mx-auto">
          Le fichier maître original est sécurisé. La chaîne de traitement d&apos;arrière-plan
          génère les dérivés de conservation (PDF/A), de lecture et les couvertures.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href={`/documents/${submitSuccess.permanentIdentifier}`}
            className="px-5 py-2.5 rounded bg-brand-900 text-white font-medium text-xs sm:text-sm hover:bg-brand-800 transition-colors"
          >
            Voir la notice publique
          </Link>
          <button
            onClick={() => {
              setSubmitSuccess(null);
              setCurrentStep(1);
              setFile(null);
              setFileSha256("");
              setTitle("");
              setAbstract("");
              setTitleTouched(false);
              setAbstractTouched(false);
              setHonorDeclarationAccepted(false);
            }}
            className="px-5 py-2.5 rounded border border-slate-300 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 transition-colors"
          >
            Déposer un autre document
          </button>
        </div>
      </div>
    );
  }

  // ─── Wizard UI ─────────────────────────────────────────────────────────────
  return (
    <>
      {/* Full-screen overlay during submission */}
      <SubmitOverlay
        visible={submitting}
        title="Publication en cours…"
        description="Envoi du document et enregistrement. Veuillez ne pas fermer cette page."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">

        {/* Header */}
        <div className="border-b border-slate-200 pb-5">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Déposer un document intellectuel
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Dépôt direct, conservation du maître intact et attribution d&apos;un identifiant pérenne.
          </p>
          <StepBar current={currentStep} total={4} />
        </div>

        {/* Draft restored notification */}
        {draftRestored && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Vos informations saisies précédemment ont été restaurées automatiquement.</span>
            </span>
            <button
              type="button"
              onClick={clearDraft}
              className="text-[11px] text-blue-700 underline font-semibold hover:text-blue-900 shrink-0"
            >
              Effacer le brouillon
            </button>
          </div>
        )}

        {/* Auth guard banner (always visible if not logged in) */}
        {!authLoading && !isAuthenticated && (
          <AuthGuardBanner callbackUrl={callbackUrl} />
        )}

        {authLoading && (
          <div className="flex justify-center py-4">
            <Spinner size="sm" className="text-slate-400" label="Vérification de la session…" />
          </div>
        )}

        {/* ═══ STEP 1: FILE UPLOAD ═══════════════════════════════════════════ */}
        {currentStep === 1 && (
          <div className="space-y-6">

            {/* Drop zone */}
            <label
              className="block p-8 border-2 border-dashed border-slate-300 hover:border-brand-700 bg-slate-50/50 rounded-lg text-center transition-colors cursor-pointer group"
              onDragOver={(e) => { e.preventDefault(); }}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleFileChange(f);
              }}
            >
              <Upload className="w-10 h-10 text-slate-400 group-hover:text-brand-700 mx-auto mb-3 transition-colors" />
              <h3 className="text-base font-serif font-bold text-slate-900">
                Glissez-déposez votre document PDF ici
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Format PDF obligatoire · Taille maximale : <strong>{MAX_FILE_SIZE_LABEL}</strong>
              </p>

              <span className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded bg-brand-900 hover:bg-brand-800 text-white text-xs font-medium transition-colors shadow-sm">
                <FileText className="w-3.5 h-3.5" />
                Parcourir mes fichiers
              </span>

              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => { if (e.target.files?.[0]) handleFileChange(e.target.files[0]); }}
              />
            </label>

            {/* File selected */}
            {file && !fileError && (
              <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded bg-brand-50 border border-brand-200 flex items-center justify-center shrink-0">
                    <FileCheck className="w-4 h-4 text-brand-900" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{file.name}</p>
                    <FileSizeBar sizeBytes={file.size} />
                  </div>
                  {isHashing ? (
                    <Spinner size="sm" className="text-brand-700 shrink-0" />
                  ) : (
                    <Badge variant="success">Prêt</Badge>
                  )}
                </div>
                {isHashing ? (
                  <p className="text-[11px] text-slate-400 animate-pulse">
                    Calcul de l&apos;empreinte SHA-256 en cours…
                  </p>
                ) : fileSha256 ? (
                  <p className="text-[11px] font-mono text-slate-400 truncate">
                    SHA-256 : {fileSha256}
                  </p>
                ) : null}
              </div>
            )}

            {/* File error */}
            {fileError && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded text-xs text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{fileError}</span>
              </div>
            )}

            {/* Scan from phone */}
            <div className="bg-paper-100 border border-paper-300 rounded p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-white border border-paper-300 flex items-center justify-center text-slate-700 shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-serif font-bold text-slate-900">
                    Vous disposez d&apos;un document papier ?
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    Numérisez page par page directement depuis la caméra de votre téléphone.
                  </p>
                </div>
              </div>
              <Link
                href="/numerisation"
                className="px-3.5 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded whitespace-nowrap"
              >
                Lancer la numérisation
              </Link>
            </div>

            {/* Specs */}
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  Document PDF · texte ou numérisé · jusqu&apos;à{" "}
                  <strong className="text-slate-800">{MAX_FILE_SIZE_LABEL}</strong> par fichier
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                ✓ Dépôt académique libre et gratuit
              </span>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                disabled={!file || !!fileError || isHashing}
                onClick={goToStep2}
                className={!isAuthenticated && file && !fileError ? "relative" : ""}
              >
                {!isAuthenticated && file && !fileError ? (
                  <>
                    <Lock className="w-3.5 h-3.5 mr-1.5" />
                    <span>Connexion requise pour continuer</span>
                  </>
                ) : (
                  <>
                    <span>Continuer vers la description</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* ═══ STEP 2: METADATA ══════════════════════════════════════════════ */}
        {currentStep === 2 && (
          <div className="space-y-5">

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Titre du document <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setTitleTouched(true)}
                placeholder="Ex. Histoire constitutionnelle d'Haïti : de 1804 à nos jours"
                className={`w-full px-3 py-2 text-sm border rounded focus:ring-2 focus:ring-brand-700 focus:outline-none transition-colors ${
                  titleTouched && title.trim().length < 3
                    ? "border-rose-400 bg-rose-50"
                    : "border-slate-300"
                }`}
              />
              {titleTouched && title.trim().length < 3 && (
                <FieldError msg="Le titre doit contenir au moins 3 caractères." />
              )}
            </div>

            {/* Abstract */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Résumé (Abstract) <span className="text-rose-600">*</span>
              </label>
              <textarea
                required
                rows={5}
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                onBlur={() => setAbstractTouched(true)}
                placeholder="Présentez brièvement les objectifs, la méthodologie et les conclusions principales de votre travail…"
                className={`w-full px-3 py-2 text-sm border rounded focus:ring-2 focus:ring-brand-700 focus:outline-none resize-y transition-colors ${
                  abstractTouched && abstract.trim().length < 10
                    ? "border-rose-400 bg-rose-50"
                    : "border-slate-300"
                }`}
              />
              <div className="flex items-center justify-between mt-1">
                {abstractTouched && abstract.trim().length < 10 ? (
                  <FieldError msg="Le résumé doit contenir au moins 10 caractères." />
                ) : (
                  <span />
                )}
                <span className="text-[11px] text-slate-400 shrink-0">
                  {abstract.length} caractères
                </span>
              </div>
            </div>

            {/* Type + Year + Language */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Type d&apos;œuvre <span className="text-rose-600">*</span>
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none bg-white"
                >
                  <option value="THESIS_DISSERTATION">Thèse ou mémoire universitaire</option>
                  <option value="BOOK_ESSAY">Livre ou essai</option>
                  <option value="HISTORICAL_ARCHIVE">Archive historique et patrimoine</option>
                  <option value="REPORT_STUDY">Rapport ou étude technique</option>
                  <option value="ARTICLE_PAPER">Article de recherche ou communication</option>
                  <option value="OTHER_INTELLECTUAL">Autre œuvre intellectuelle</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Année de publication ou soutenance
                </label>
                <input
                  type="number"
                  min={1804}
                  max={new Date().getFullYear() + 1}
                  value={publicationYear}
                  onChange={(e) => setPublicationYear(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Langue principale
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none bg-white"
                >
                  <option value="fr">Français (fr)</option>
                  <option value="ht">Kreyòl ayisyen (ht)</option>
                  <option value="en">English (en)</option>
                  <option value="es">Español (es)</option>
                </select>
              </div>
            </div>

            {/* Discipline + Institution */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Discipline académique
                </label>
                <input
                  type="text"
                  value={discipline}
                  onChange={(e) => setDiscipline(e.target.value)}
                  placeholder="Ex. Droit, Sciences Économiques, Histoire…"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Institution de rattachement ou éditeur
                  </label>
                  <button
                    type="button"
                    onClick={() => { setIsCustomInstitution(!isCustomInstitution); setInstitutionName(""); }}
                    className="text-xs text-brand-900 hover:text-brand-700 font-medium underline"
                  >
                    {isCustomInstitution ? "← Liste répertoriée" : "+ Autre institution"}
                  </button>
                </div>

                {!isCustomInstitution ? (
                  <div className="relative">
                    <input
                      type="text"
                      list="institutions-datalist"
                      value={institutionName}
                      onChange={(e) => setInstitutionName(e.target.value)}
                      placeholder="Tapez le nom ou sigle (UEH, UniQ, CTPEA…)"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
                    />
                    {institutionsLoading && (
                      <span className="absolute right-2 top-1/2 -translate-y-1/2">
                        <Spinner size="xs" className="text-slate-400" />
                      </span>
                    )}
                    <datalist id="institutions-datalist">
                      {availableInstitutions.map((inst) => (
                        <option key={inst.id} value={inst.name}>
                          {inst.acronym ? `(${inst.acronym})` : ""}
                        </option>
                      ))}
                    </datalist>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Sélectionnez votre établissement ou tapez son sigle officiel.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 p-3 bg-amber-50/70 border border-amber-200 rounded-lg">
                    <input
                      type="text"
                      value={institutionName}
                      onChange={(e) => setInstitutionName(e.target.value)}
                      placeholder="Nom complet de votre université, faculté ou organisme"
                      className="w-full px-3 py-2 text-sm border border-amber-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none bg-white"
                    />
                    <p className="text-[11px] text-amber-800">
                      ℹ️ Cette institution sera enregistrée et validée par l&apos;équipe éditoriale.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Thesis specifics */}
            {docType === "THESIS_DISSERTATION" && (
              <div className="p-4 bg-paper-50 border border-slate-200 rounded space-y-3">
                <h4 className="text-xs font-serif font-bold text-slate-900">
                  Spécificités Thèse et Mémoire
                </h4>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Institution de soutenance
                  </label>
                  <input
                    type="text"
                    value={defenseInstitution}
                    onChange={(e) => setDefenseInstitution(e.target.value)}
                    placeholder="Ex. Faculté de Droit et des Sciences Économiques (FDSE)"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none bg-white"
                  />
                </div>
                <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasInstitutionApproval}
                    onChange={(e) => setHasInstitutionApproval(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-brand-900 focus:ring-brand-700"
                  />
                  <span>
                    J&apos;atteste disposer de l&apos;autorisation de l&apos;institution de soutenance
                    pour déposer ce travail, lorsque son règlement intérieur l&apos;exige.
                  </span>
                </label>
              </div>
            )}

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setCurrentStep(1)}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                <span>Retour au fichier</span>
              </Button>
              <Button
                disabled={title.trim().length < 3 || abstract.trim().length < 10}
                onClick={() => {
                  setTitleTouched(true);
                  setAbstractTouched(true);
                  if (title.trim().length >= 3 && abstract.trim().length >= 10) {
                    setCurrentStep(3);
                  }
                }}
              >
                <span>Continuer vers les droits</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}

        {/* ═══ STEP 3: RIGHTS & LICENSES ════════════════════════════════════ */}
        {currentStep === 3 && (
          <div className="space-y-6">

            {/* Access level */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Niveau d&apos;ouverture souhaité pour le public
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    value: "OPEN_ACCESS",
                    label: "Accès libre (Recommandé)",
                    desc: "Lecture en ligne et téléchargement du texte intégral sans barrière.",
                  },
                  {
                    value: "ONLINE_READING_ONLY",
                    label: "Lecture en ligne seule",
                    desc: "Lecture autorisée dans le lecteur, téléchargement direct désactivé.",
                  },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`p-3.5 border rounded cursor-pointer transition-colors ${
                      accessLevel === opt.value
                        ? "border-brand-900 bg-brand-50/50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="accessLevel"
                        value={opt.value}
                        checked={accessLevel === opt.value}
                        onChange={(e) => setAccessLevel(e.target.value)}
                        className="text-brand-900"
                      />
                      <span className="font-semibold text-xs text-slate-900">{opt.label}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 pl-5">{opt.desc}</p>
                  </label>
                ))}
              </div>
            </div>

            {/* License CC */}
            <div className="p-4 bg-paper-100 border border-paper-300 rounded space-y-4">
              <h4 className="text-xs font-serif font-bold text-slate-900">
                Licence de diffusion (Creative Commons)
              </h4>
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowCommercial}
                    onChange={(e) => setAllowCommercial(e.target.checked)}
                    className="rounded border-slate-300 text-brand-900 focus:ring-brand-700"
                  />
                  <span>Autoriser les utilisations commerciales de votre travail</span>
                </label>

                <div className="text-xs text-slate-700 space-y-1">
                  <span className="block font-medium">Autoriser les modifications / adaptations :</span>
                  <div className="flex flex-col sm:flex-row gap-4 pt-1">
                    {(
                      [
                        { value: "yes", label: "Oui (Libre)" },
                        { value: "share_alike", label: "Oui, sous partage à l'identique (SA)" },
                        { value: "no", label: "Non (Pas de modification)" },
                      ] as const
                    ).map((opt) => (
                      <label key={opt.value} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="derivatives"
                          checked={derivativesOption === opt.value}
                          onChange={() => setDerivativesOption(opt.value)}
                          className="text-brand-900"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Deduced license */}
              <div className="pt-3 border-t border-paper-300/60 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <span className="text-slate-500">Licence résultante :</span>
                  <div className="font-semibold text-slate-900">{currentLicenseDetails.name}</div>
                </div>
                <a
                  href={currentLicenseDetails.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-900 underline inline-flex items-center gap-1 shrink-0"
                >
                  <span>Texte officiel</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* External review */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded">
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={openForExternalReview}
                  onChange={(e) => setOpenForExternalReview(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-brand-900 focus:ring-brand-700"
                />
                <span>
                  <strong>Ouvrir mon œuvre à l&apos;évaluation par des partenaires externes :</strong>{" "}
                  J&apos;autorise des organismes académiques ou sociétés savantes partenaires à évaluer
                  mon œuvre lorsque ces conventions seront actives.
                </span>
              </label>
            </div>

            {/* Honor declaration */}
            <div
              className={`p-4 border rounded transition-colors ${
                honorDeclarationAccepted
                  ? "bg-emerald-50 border-emerald-300"
                  : "bg-amber-50 border-amber-200"
              }`}
            >
              <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={honorDeclarationAccepted}
                  onChange={(e) => setHonorDeclarationAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-amber-300 text-brand-900 focus:ring-brand-700"
                />
                <span className={honorDeclarationAccepted ? "text-emerald-900" : "text-amber-950 font-medium"}>
                  <strong>Déclaration sur l&apos;honneur obligatoire :</strong> Je déclare être
                  l&apos;auteur ou disposer des droits et autorisations nécessaires pour déposer et
                  diffuser ce document sur BiblioTonik. Je certifie que ce document respecte le droit
                  d&apos;auteur, la vie privée et les droits des tiers.
                </span>
              </label>
            </div>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setCurrentStep(2)}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                <span>Retour à la description</span>
              </Button>
              <Button
                disabled={!honorDeclarationAccepted}
                onClick={() => setCurrentStep(4)}
              >
                <span>Vérifier le récapitulatif</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}

        {/* ═══ STEP 4: SUMMARY & SUBMISSION ═════════════════════════════════ */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
              <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3">
                Récapitulatif de votre dépôt
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {[
                  { label: "Titre", value: title },
                  {
                    label: "Fichier",
                    value: file
                      ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} Mo`
                      : "—",
                  },
                  { label: "Type d'œuvre", value: docType.replace(/_/g, " ").toLowerCase() },
                  { label: "Année · Langue", value: `${publicationYear} · ${language}` },
                  { label: "Institution", value: institutionName || "Non renseignée" },
                  { label: "Licence", value: currentLicenseDetails.name },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <span className="text-slate-400 block">{label} :</span>
                    <span className="font-semibold text-slate-900">{value}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant={accessLevel === "OPEN_ACCESS" ? "success" : "default"}>
                  {accessLevel === "OPEN_ACCESS" ? "Accès libre" : "Lecture seule"}
                </Badge>
                {honorDeclarationAccepted && (
                  <Badge variant="success">Déclaration signée</Badge>
                )}
              </div>

              <div className="border-t border-slate-100 pt-4 text-xs">
                <span className="text-slate-400 block mb-1">Résumé :</span>
                <p className="text-slate-700 italic bg-slate-50 p-3 rounded leading-relaxed line-clamp-4">
                  &ldquo;{abstract}&rdquo;
                </p>
              </div>
            </div>

            <div className="p-3 bg-paper-100 rounded border border-paper-300 text-xs text-slate-700 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-900 shrink-0" />
              <span>
                Votre document sera publié immédiatement et un identifiant permanent lui sera attribué.
                Le fichier maître est conservé intact.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4">
              <Button variant="outline" onClick={() => setCurrentStep(3)}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                <span>Modifier les options</span>
              </Button>
              <Button
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="bg-brand-900 hover:bg-brand-800 text-white px-6 py-2.5 font-semibold gap-2"
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" className="text-white" />
                    <span>Publication en cours…</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Confirmer et publier</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
