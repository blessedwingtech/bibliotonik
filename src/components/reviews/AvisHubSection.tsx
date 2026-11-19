"use client";

import React, { useState, useEffect } from "react";
import {
  Star,
  ShieldCheck,
  MessageSquarePlus,
  Globe,
  Building,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  Review,
  ReviewStats,
  fetchReviews,
  fetchReviewStats,
  AVIS_SITE_CODE,
} from "@/lib/avis-hub-client";
import { AvisModal } from "./AvisModal";
import { Button } from "@/components/ui/Button";

export function AvisHubSection() {
  const [activeTab, setActiveTab] = useState<"LOCAL" | "GLOBAL">("LOCAL");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats>({ averageRating: 4.9, totalReviews: 0 });
  const [loading, setLoading] = useState<boolean>(true);
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const loadData = async (tab: "LOCAL" | "GLOBAL") => {
    setLoading(true);
    const sourceParam = tab === "LOCAL" ? AVIS_SITE_CODE : "ALL";

    try {
      const [revs, st] = await Promise.all([
        fetchReviews({ source: sourceParam, limit: 6 }),
        fetchReviewStats(sourceParam),
      ]);

      setReviews(revs);
      setStats(st);
    } catch (err) {
      console.warn("Error loading avis:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(activeTab);
  }, [activeTab]);

  const handleReviewSubmitted = () => {
    loadData(activeTab);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Section Header with Certified Average Rating */}
      <div className="bg-gradient-to-br from-slate-900 via-primary-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            Avis certifiés du réseau BitTonik
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
            Ce que disent les chercheurs et étudiants
          </h2>
          <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
            Consultez les retours d&apos;expérience authentifiés de notre communauté universitaire et contribuez à l&apos;amélioration continue de BiblioTonik.
          </p>
        </div>

        {/* Big Rating Box */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-center space-y-2 shrink-0 min-w-[220px]">
          <div className="text-4xl sm:text-5xl font-extrabold text-amber-400 font-mono">
            {stats.averageRating.toFixed(1)}
          </div>
          <div className="flex items-center justify-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  star <= Math.round(stats.averageRating)
                    ? "text-amber-400 fill-amber-400"
                    : "text-slate-500 fill-slate-700"
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-slate-300 font-medium">
            {stats.totalReviews > 0
              ? `${stats.totalReviews} avis certifié${stats.totalReviews > 1 ? "s" : ""}`
              : "Évaluations certifiées"}
          </p>
          <div className="pt-2">
            <button
              onClick={() => setModalOpen(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm transition-all active:scale-95"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              Donner mon avis
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Switcher: BiblioTonik vs Tout le réseau */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("LOCAL")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "LOCAL"
                ? "bg-primary-700 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            Avis sur BiblioTonik
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("GLOBAL")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "GLOBAL"
                ? "bg-primary-700 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Tout le réseau BitTonik
          </button>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="text-primary-700 hover:text-primary-800 font-semibold text-xs inline-flex items-center gap-1 self-start sm:self-auto underline"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" />
          Rédiger un avis certifié
        </button>
      </div>

      {/* Reviews Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs animate-pulse space-y-3"
            >
              <div className="h-4 bg-slate-200 rounded w-1/3"></div>
              <div className="h-3 bg-slate-100 rounded w-full"></div>
              <div className="h-3 bg-slate-100 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 max-w-md mx-auto">
          <CheckCircle2 className="w-10 h-10 text-primary-700 mx-auto" />
          <h4 className="font-serif font-bold text-slate-900 text-base">
            Soyez le premier à donner votre avis !
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Partagez votre expérience sur la consultation ou le dépôt de thèses et d&apos;articles sur BiblioTonik.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setModalOpen(true)}
            className="text-xs"
          >
            Déposer le premier avis
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((rev) => {
            const initials = rev.userName
              ? rev.userName
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()
              : "AN";

            return (
              <div
                key={rev.id}
                className="bg-white border border-slate-200 hover:border-primary-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Rating Stars & Source */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= rev.rating
                              ? "text-amber-400 fill-amber-400"
                              : "text-slate-200 fill-slate-100"
                          }`}
                        />
                      ))}
                    </div>

                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono">
                      {rev.sourceSite || "BitTonik"}
                    </span>
                  </div>

                  {/* Comment */}
                  <p className="text-xs text-slate-700 leading-relaxed italic line-clamp-4">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                {/* Author Info */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2.5">
                  {rev.avatarUrl ? (
                    <img
                      src={rev.avatarUrl}
                      alt={rev.userName}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-800 font-bold text-xs flex items-center justify-center border border-primary-200">
                      {initials}
                    </div>
                  )}

                  <div className="overflow-hidden text-left">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {rev.userName}
                    </p>
                    {rev.location && (
                      <p className="text-[10px] text-slate-500 truncate">
                        {rev.location}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Submission Modal */}
      <AvisModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleReviewSubmitted}
      />
    </section>
  );
}
