"use client";

import React, { useState, useEffect, useContext } from "react";
import { SessionContext } from "next-auth/react";
import { X, Star, CheckCircle, ShieldCheck, User } from "lucide-react";
import { submitReview, AVIS_SITE_CODE } from "@/lib/avis-hub-client";
import { Button } from "@/components/ui/Button";

interface AvisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Mauvais",
  2: "Moyen",
  3: "Bien",
  4: "Très bien",
  5: "Exceptionnel",
};

export const AvisModal: React.FC<AvisModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const sessionContext = useContext(SessionContext);
  const session = sessionContext?.data;

  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [comment, setComment] = useState<string>("");

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  // Pre-fill user data when session is available
  useEffect(() => {
    if (session?.user) {
      if (session.user.name) setUserName(session.user.name);
      if (session.user.email) setUserEmail(session.user.email);
    }
  }, [session]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      setError("Votre commentaire doit comporter au moins 5 caractères.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      sourceSite: AVIS_SITE_CODE,
      userId: session?.user?.id || null,
      userName: userName.trim() || session?.user?.name || "Utilisateur anonyme",
      userEmail: userEmail.trim() || session?.user?.email || null,
      avatarUrl: session?.user?.image || null,
      location: location.trim() || null,
      rating,
      comment: comment.trim(),
      isPublic: true,
    };

    const result = await submitReview(payload);
    setSubmitting(false);

    if (!result.success) {
      setError(result.error || "Une erreur est survenue lors de l'enregistrement de votre avis.");
    } else {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setComment("");
        onSuccess();
        onClose();
      }, 1500);
    }
  };

  const activeRating = hoverRating || rating;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-serif font-bold text-slate-900 text-base">
              Donner un avis certifié sur BiblioTonik
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {session?.user && (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
              <User className="w-4 h-4 text-blue-700 shrink-0" />
              <span>
                Connecté en tant que <strong className="font-semibold">{session.user.name || session.user.email}</strong>
              </span>
            </div>
          )}

          {success ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-lg">Merci pour votre avis !</h4>
              <p className="text-xs text-slate-500">
                Votre retour d&apos;expérience contribue à renforcer la confiance et la qualité du dépôt académique.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-xs rounded-lg bg-red-50 border border-red-200 text-red-800">
                  {error}
                </div>
              )}

              {/* Star Rating Selector */}
              <div className="text-center space-y-1.5 py-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Votre note globale :
                </label>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => setRating(star)}
                      className="p-1 text-slate-300 hover:scale-110 transition-transform focus:outline-none"
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          star <= activeRating
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-200 fill-slate-100"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-xs font-semibold text-primary-700">
                  {RATING_LABELS[activeRating]}
                </p>
              </div>

              {/* Name & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {!session?.user && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Votre nom ou pseudonyme <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="ex: Jean Dupont"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-700"
                    />
                  </div>
                )}

                <div className={session?.user ? "sm:col-span-2" : ""}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ville / Pays (optionnel)
                  </label>
                  <input
                    type="text"
                    placeholder="ex: Port-au-Prince, Haïti"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-700"
                  />
                </div>
              </div>

              {/* Comment Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Votre retour d&apos;expérience <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {comment.length} / 5 min
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  placeholder="Partagez votre avis sur l'accès aux documents, la numérisation ou la conservation de vos travaux sur BiblioTonik..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-700 leading-relaxed"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  className="text-xs"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={submitting || comment.trim().length < 5}
                  className="text-xs"
                >
                  {submitting ? "Publication en cours..." : "Publier mon avis certifié"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
