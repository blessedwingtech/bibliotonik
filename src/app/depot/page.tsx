"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Upload,
  FileCheck,
  Smartphone,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  Heart,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  LicenseCode,
  inferLicenseFromPermissions,
  getLicenseDetails,
} from "@/lib/licenses";

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB max per academic document

export default function DepositWizardPage() {
  const router = useRouter();

  // Wizard Step (1 to 4)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: File State
  const [file, setFile] = useState<File | null>(null);
  const [fileSha256, setFileSha256] = useState<string>("");
  const [isHashing, setIsHashing] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);

  // Step 2: Metadata State
  const [title, setTitle] = useState<string>("");
  const [abstract, setAbstract] = useState<string>("");
  const [docType, setDocType] = useState<string>("THESIS_DISSERTATION");
  const [language, setLanguage] = useState<string>("fr");
  const [publicationYear, setPublicationYear] = useState<number>(
    new Date().getFullYear(),
  );
  const [discipline, setDiscipline] = useState<string>("");
  const [institutionName, setInstitutionName] = useState<string>("");
  const [defenseInstitution, setDefenseInstitution] = useState<string>("");
  const [hasInstitutionApproval, setHasInstitutionApproval] =
    useState<boolean>(false);
  const [isThirdPartyDeposit, setIsThirdPartyDeposit] =
    useState<boolean>(false);
  const [thirdPartyStatement, setThirdPartyStatement] = useState<string>("");

  // Dynamic institutions list & custom entry toggle
  const [availableInstitutions, setAvailableInstitutions] = useState<
    { id: string; name: string; acronym?: string | null }[]
  >([]);
  const [isCustomInstitution, setIsCustomInstitution] = useState<boolean>(false);

  useEffect(() => {
    async function loadInstitutions() {
      try {
        const res = await fetch("/api/institutions");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.institutions)) {
            setAvailableInstitutions(data.institutions);
          }
        }
      } catch {}
    }
    loadInstitutions();
  }, []);

  // Step 3: Rights & Licenses State
  const [accessLevel, setAccessLevel] = useState<string>("OPEN_ACCESS");
  const [allowCommercial, setAllowCommercial] = useState<boolean>(true);
  const [derivativesOption, setDerivativesOption] = useState<
    "yes" | "no" | "share_alike"
  >("yes");
  const [openForExternalReview, setOpenForExternalReview] =
    useState<boolean>(false);
  const [honorDeclarationAccepted, setHonorDeclarationAccepted] =
    useState<boolean>(false);

  // Submission State
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<{
    permanentIdentifier: string;
    slug: string;
  } | null>(null);

  // Deducing license based on permissions
  const deducedLicenseCode: LicenseCode = inferLicenseFromPermissions({
    allowCommercial,
    derivatives: derivativesOption,
  });
  const currentLicenseDetails = getLicenseDetails(deducedLicenseCode);

  // Compute SHA-256 on client side via Web Crypto API
  const handleFileChange = async (selectedFile: File) => {
    setFileError(null);
    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setFileError("Seuls les fichiers PDF sont acceptés.");
      return;
    }
    if (selectedFile.size > MAX_FILE_SIZE) {
      setFileError("Le fichier dépasse la taille maximale autorisée de 50 Mo.");
      return;
    }

    setFile(selectedFile);
    setIsHashing(true);

    try {
      const buffer = await selectedFile.arrayBuffer();
      const digestBuffer = await crypto.subtle.digest("SHA-256", buffer);
      const hashArray = Array.from(new Uint8Array(digestBuffer));
      const hashHex = hashArray
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      setFileSha256(hashHex);
    } catch {
      setFileSha256("");
    } finally {
      setIsHashing(false);
    }
  };

  // Check if arriving from the mobile scanner with a prepared PDF
  useEffect(() => {
    try {
      const scannedDataUrl = sessionStorage.getItem("btk_scanned_pdf");
      const scannedName =
        sessionStorage.getItem("btk_scanned_pdf_name") || "document_numerise.pdf";

      if (scannedDataUrl) {
        sessionStorage.removeItem("btk_scanned_pdf");
        sessionStorage.removeItem("btk_scanned_pdf_name");

        fetch(scannedDataUrl)
          .then((res) => res.blob())
          .then((blob) => {
            const scannedFile = new File([blob], scannedName, {
              type: "application/pdf",
            });
            handleFileChange(scannedFile);
          })
          .catch((err) => console.error("Erreur chargement PDF numérisé:", err));
      }
    } catch {
      // In private browsing or storage quota edge cases
    }
  }, []);

  const handleFinalSubmit = async () => {
    if (!file) {
      setSubmitError("Veuillez joindre un fichier PDF valide.");
      return;
    }
    if (!honorDeclarationAccepted) {
      setSubmitError(
        "L'acceptation de la déclaration sur l'honneur est obligatoire.",
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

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
      formData.append(
        "hasInstitutionApproval",
        hasInstitutionApproval ? "true" : "false",
      );
      formData.append(
        "isThirdPartyDeposit",
        isThirdPartyDeposit ? "true" : "false",
      );
      formData.append("thirdPartyStatement", thirdPartyStatement);
      formData.append(
        "honorDeclarationAccepted",
        honorDeclarationAccepted ? "true" : "false",
      );

      const res = await fetch("/api/documents/deposit", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setSubmitError(data.error || "Une erreur est survenue lors du dépôt.");
      } else {
        setSubmitSuccess({
          permanentIdentifier: data.permanentIdentifier,
          slug: data.slug,
        });
      }
    } catch {
      setSubmitError("Erreur de communication avec le serveur.");
    } finally {
      setSubmitting(false);
    }
  };

  // If successfully published
  if (submitSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
          <CheckCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-950">
          Document déposé et publié avec succès !
        </h1>
        <p className="text-sm text-slate-600">
          Votre œuvre a été enregistrée de façon pérenne sous l&apos;identifiant
          permanent :
        </p>
        <div className="p-3 bg-paper-100 rounded border border-paper-300 font-mono text-base font-semibold text-brand-900 select-all">
          {submitSuccess.permanentIdentifier}
        </div>
        <p className="text-xs text-slate-500 max-w-lg mx-auto">
          Le fichier maître original est sécurisé. La chaîne de traitement
          d&apos;arrière-plan génère les dérivés de conservation (PDF/A), de
          lecture et les couvertures.
        </p>
        <div className="pt-4 flex items-center justify-center gap-4">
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
              setTitle("");
              setAbstract("");
            }}
            className="px-5 py-2.5 rounded border border-slate-300 bg-white text-slate-700 font-medium text-xs sm:text-sm hover:bg-slate-50 transition-colors"
          >
            Déposer un autre document
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Steps Breadcrumb */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Déposer un document intellectuel
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Dépôt direct, conservation du maître intact et attribution d&apos;un
          identifiant pérenne.
        </p>

        {/* Wizard Steps Navigation */}
        <div className="grid grid-cols-4 gap-2 sm:gap-4 mt-6">
          <div
            className={`p-2.5 border-b-2 text-xs font-semibold ${
              currentStep === 1
                ? "border-brand-900 text-brand-900"
                : currentStep > 1
                  ? "border-emerald-600 text-emerald-800"
                  : "border-slate-200 text-slate-400"
            }`}
          >
            1. Fichier
          </div>
          <div
            className={`p-2.5 border-b-2 text-xs font-semibold ${
              currentStep === 2
                ? "border-brand-900 text-brand-900"
                : currentStep > 2
                  ? "border-emerald-600 text-emerald-800"
                  : "border-slate-200 text-slate-400"
            }`}
          >
            2. Description
          </div>
          <div
            className={`p-2.5 border-b-2 text-xs font-semibold ${
              currentStep === 3
                ? "border-brand-900 text-brand-900"
                : currentStep > 3
                  ? "border-emerald-600 text-emerald-800"
                  : "border-slate-200 text-slate-400"
            }`}
          >
            3. Droits & Licence
          </div>
          <div
            className={`p-2.5 border-b-2 text-xs font-semibold ${
              currentStep === 4
                ? "border-brand-900 text-brand-900"
                : "border-slate-200 text-slate-400"
            }`}
          >
            4. Récapitulatif
          </div>
        </div>
      </div>

      {submitError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* ================= STEP 1: FILE UPLOAD ================= */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="p-8 border-2 border-dashed border-slate-300 hover:border-brand-700 bg-slate-50/50 rounded-lg text-center transition-colors">
            <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-serif font-bold text-slate-900">
              Glissez-déposez votre document PDF ici
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Format PDF obligatoire. Taille maximale : <strong>8 Mo</strong>.
              Le fichier maître est conservé intact.
            </p>

            <div className="mt-4">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded bg-brand-900 hover:bg-brand-800 text-white text-xs font-medium transition-colors shadow-2xs">
                <span>Parcourir mes fichiers</span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0])
                      handleFileChange(e.target.files[0]);
                  }}
                />
              </label>
            </div>

            {file && (
              <div className="mt-6 p-4 bg-white border border-slate-200 rounded max-w-md mx-auto text-left space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                  <span className="truncate">{file.name}</span>
                  <Badge variant="success">
                    {(file.size / 1024 / 1024).toFixed(2)} Mo
                  </Badge>
                </div>
                {isHashing ? (
                  <p className="text-[11px] text-slate-500">
                    Calcul de l&apos;empreinte SHA-256...
                  </p>
                ) : (
                  <p className="text-[11px] font-mono text-slate-500 truncate">
                    SHA-256 : {fileSha256}
                  </p>
                )}
              </div>
            )}

            {fileError && (
              <p className="text-xs text-rose-600 mt-3">{fileError}</p>
            )}
          </div>

          {/* Smartphone Scan Option (EF-16) */}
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
                  Numérisez page par page directement depuis votre caméra de
                  téléphone portable.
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

          {/* Technical Specifications Notice */}
          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-800">Spécifications :</span>
              <span>Document PDF au format texte ou numérisé (jusqu&apos;à 50 Mo par fichier).</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
              ✓ Dépôt académique libre et gratuit
            </span>
          </div>

          <div className="flex justify-end pt-4">
            <Button
              disabled={!file || !!fileError || isHashing}
              onClick={() => setCurrentStep(2)}
            >
              <span>Continuer vers la description</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* ================= STEP 2: METADATA DESCRIPTION ================= */}
      {currentStep === 2 && (
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Titre du document <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Histoire constitutionnelle d'Haïti : de 1804 à nos jours"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Résumé (Abstract) <span className="text-rose-600">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              placeholder="Présentez brièvement les objectifs, la méthodologie et les conclusions principales de votre travail..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
            />
          </div>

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
                <option value="THESIS_DISSERTATION">
                  Thèse ou mémoire universitaire
                </option>
                <option value="BOOK_ESSAY">Livre ou essai</option>
                <option value="HISTORICAL_ARCHIVE">
                  Archive historique et patrimoine
                </option>
                <option value="REPORT_STUDY">Rapport ou étude technique</option>
                <option value="ARTICLE_PAPER">
                  Article de recherche ou communication
                </option>
                <option value="OTHER_INTELLECTUAL">
                  Autre œuvre intellectuelle
                </option>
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
                onChange={(e) =>
                  setPublicationYear(parseInt(e.target.value, 10))
                }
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Discipline académique
              </label>
              <input
                type="text"
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
                placeholder="Ex. Droit, Sciences Économiques, Histoire..."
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
                  onClick={() => {
                    setIsCustomInstitution(!isCustomInstitution);
                    setInstitutionName("");
                  }}
                  className="text-xs text-brand-900 hover:text-brand-700 font-medium underline"
                >
                  {isCustomInstitution
                    ? "Choisir parmi les universités répertoriées"
                    : "+ Autre institution non répertoriée"}
                </button>
              </div>

              {!isCustomInstitution ? (
                <div>
                  <input
                    type="text"
                    list="institutions-datalist"
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    placeholder="Tapez le nom ou sigle (ex: UEH, UniQ, CTPEA, UNDH)..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
                  />
                  <datalist id="institutions-datalist">
                    {availableInstitutions.map((inst) => (
                      <option key={inst.id} value={inst.name}>
                        {inst.acronym ? `(${inst.acronym})` : ""}
                      </option>
                    ))}
                  </datalist>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Sélectionnez votre établissement ou commencez à taper son sigle officiel.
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
                    ℹ️ Cette nouvelle institution sera enregistrée dans le fonds documentaire et validée par l&apos;équipe éditoriale.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Conditional field for Thesis (EF-07) */}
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
                  J&apos;atteste disposer de l&apos;autorisation de
                  l&apos;institution de soutenance pour déposer ce travail,
                  lorsque son règlement intérieur l&apos;exige.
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
              onClick={() => setCurrentStep(3)}
            >
              <span>Continuer vers les droits</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* ================= STEP 3: RIGHTS & LICENSES ================= */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Niveau d&apos;ouverture souhaité pour le public
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-3.5 border rounded cursor-pointer transition-colors ${
                  accessLevel === "OPEN_ACCESS"
                    ? "border-brand-900 bg-brand-50/50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="accessLevel"
                    value="OPEN_ACCESS"
                    checked={accessLevel === "OPEN_ACCESS"}
                    onChange={(e) => setAccessLevel(e.target.value)}
                    className="text-brand-900"
                  />
                  <span className="font-semibold text-xs text-slate-900">
                    Accès libre (Recommandé)
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 pl-5">
                  Lecture en ligne et téléchargement du texte intégral sans
                  barrière.
                </p>
              </label>

              <label
                className={`p-3.5 border rounded cursor-pointer transition-colors ${
                  accessLevel === "ONLINE_READING_ONLY"
                    ? "border-brand-900 bg-brand-50/50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="accessLevel"
                    value="ONLINE_READING_ONLY"
                    checked={accessLevel === "ONLINE_READING_ONLY"}
                    onChange={(e) => setAccessLevel(e.target.value)}
                    className="text-brand-900"
                  />
                  <span className="font-semibold text-xs text-slate-900">
                    Lecture en ligne seule
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 pl-5">
                  Lecture autorisée dans le lecteur, téléchargement direct
                  désactivé.
                </p>
              </label>
            </div>
          </div>

          {/* Deducing Creative Commons license (EF-13) */}
          <div className="p-4 bg-paper-100 border border-paper-300 rounded space-y-4">
            <h4 className="text-xs font-serif font-bold text-slate-900">
              Définition de la licence de diffusion (Cases compréhensibles)
            </h4>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowCommercial}
                  onChange={(e) => setAllowCommercial(e.target.checked)}
                  className="rounded border-slate-300 text-brand-900 focus:ring-brand-700"
                />
                <span>
                  Autoriser les utilisations commerciales de votre travail
                </span>
              </label>

              <div className="text-xs text-slate-700 space-y-1">
                <span className="block font-medium">
                  Autoriser les modifications / adaptations :
                </span>
                <div className="flex flex-col sm:flex-row gap-4 pt-1">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="derivatives"
                      checked={derivativesOption === "yes"}
                      onChange={() => setDerivativesOption("yes")}
                      className="text-brand-900"
                    />
                    <span>Oui (Libre)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="derivatives"
                      checked={derivativesOption === "share_alike"}
                      onChange={() => setDerivativesOption("share_alike")}
                      className="text-brand-900"
                    />
                    <span>
                      Oui, sous conditions de partage à l&apos;identique (SA)
                    </span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="derivatives"
                      checked={derivativesOption === "no"}
                      onChange={() => setDerivativesOption("no")}
                      className="text-brand-900"
                    />
                    <span>Non (Pas de modification)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Deduced License Result Box */}
            <div className="pt-3 border-t border-paper-300/60 flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className="text-slate-500">Licence résultante :</span>
                <div className="font-semibold text-slate-900">
                  {currentLicenseDetails.name}
                </div>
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

          {/* External Review Authorization (EF-15) */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded">
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={openForExternalReview}
                onChange={(e) => setOpenForExternalReview(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-brand-900 focus:ring-brand-700"
              />
              <span>
                <strong>
                  Ouvrir mon œuvre à l&apos;évaluation par des partenaires
                  externes :
                </strong>{" "}
                J&apos;autorise des organismes académiques ou sociétés savantes
                partenaires à évaluer mon œuvre lorsque ces conventions seront
                actives.
              </span>
            </label>
          </div>

          {/* Mandatory Declaration of Honor (EF-06) */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded">
            <label className="flex items-start gap-2.5 text-xs text-amber-950 font-medium cursor-pointer">
              <input
                type="checkbox"
                required
                checked={honorDeclarationAccepted}
                onChange={(e) => setHonorDeclarationAccepted(e.target.checked)}
                className="mt-0.5 rounded border-amber-300 text-brand-900 focus:ring-brand-700"
              />
              <span>
                <strong>Déclaration sur l&apos;honneur obligatoire :</strong> Je
                déclare être l&apos;auteur ou disposer des droits et
                autorisations nécessaires pour déposer et diffuser ce document
                sur BiblioTonik. Je certifie que ce document respecte le droit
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

      {/* ================= STEP 4: SUMMARY & SUBMISSION ================= */}
      {currentStep === 4 && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded p-6 space-y-4">
            <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3">
              Récapitulatif de votre dépôt
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block">Titre :</span>
                <span className="font-semibold text-slate-900">{title}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Fichier :</span>
                <span className="font-semibold text-slate-900">
                  {file?.name} (
                  {(file ? file.size / 1024 / 1024 : 0).toFixed(2)} Mo)
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">
                  Type d&apos;œuvre :
                </span>
                <span className="font-semibold text-slate-900">{docType}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Année & Langue :</span>
                <span className="font-semibold text-slate-900">
                  {publicationYear} ({language})
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">
                  Licence de diffusion :
                </span>
                <span className="font-semibold text-slate-900">
                  {currentLicenseDetails.name}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">
                  Niveau d&apos;accès :
                </span>
                <Badge variant="default">{accessLevel}</Badge>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs">
              <span className="text-slate-400 block mb-1">Résumé :</span>
              <p className="text-slate-700 italic bg-slate-50 p-3 rounded">
                &ldquo;{abstract}&rdquo;
              </p>
            </div>
          </div>

          <div className="p-3 bg-paper-100 rounded border border-paper-300 text-xs text-slate-700 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-900 shrink-0" />
            <span>
              Votre document sera publié immédiatement. Un identifiant permanent
              lui sera attribué.
            </span>
          </div>

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={() => setCurrentStep(3)}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              <span>Modifier les options</span>
            </Button>
            <Button
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="bg-brand-900 hover:bg-brand-800 text-white px-6 py-2.5 font-semibold"
            >
              <span>
                {submitting
                  ? "Publication en cours..."
                  : "Confirmer et publier"}
              </span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
