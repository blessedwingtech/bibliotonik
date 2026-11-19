"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Filter,
  BookOpen,
  GraduationCap,
  Archive,
  FileText,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const query = searchParams.get("q") || "";
  const typeFilter = searchParams.get("type") || "";
  const accessFilter = searchParams.get("access") || "";

  const [inputQuery, setInputQuery] = useState(query);
  const [results, setResults] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchResults() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (typeFilter) params.set("type", typeFilter);
        if (accessFilter) params.set("access", accessFilter);

        const res = await fetch(`/api/search?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.items || []);
          setTotal(data.total || 0);
        }
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchResults();
  }, [query, typeFilter, accessFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (inputQuery.trim()) {
      params.set("q", inputQuery.trim());
    } else {
      params.delete("q");
    }
    router.push(`/recherche?${params.toString()}`);
  };

  const setFilterParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/recherche?${params.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Search Form */}
      <div className="bg-white p-4 sm:p-6 border border-slate-200 rounded shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Rechercher par titre, auteur, mots-clés, discipline..."
              className="w-full pl-11 pr-4 py-2.5 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-brand-700 focus:outline-none"
            />
          </div>
          <Button type="submit" className="px-6">
            Rechercher
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <aside className="space-y-6">
          <div className="bg-white p-4 border border-slate-200 rounded space-y-4">
            <h3 className="font-serif font-bold text-sm text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Filter className="w-4 h-4 text-brand-900" />
              <span>Filtres</span>
            </h3>

            {/* Type Filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                Type d&apos;œuvre
              </label>
              <div className="space-y-1 text-xs">
                <button
                  onClick={() => setFilterParam("type", "")}
                  className={`block w-full text-left px-2 py-1 rounded ${
                    !typeFilter
                      ? "bg-brand-50 text-brand-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Tous les types
                </button>
                <button
                  onClick={() => setFilterParam("type", "THESIS_DISSERTATION")}
                  className={`block w-full text-left px-2 py-1 rounded ${
                    typeFilter === "THESIS_DISSERTATION"
                      ? "bg-brand-50 text-brand-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Thèses & Mémoires
                </button>
                <button
                  onClick={() => setFilterParam("type", "BOOK_ESSAY")}
                  className={`block w-full text-left px-2 py-1 rounded ${
                    typeFilter === "BOOK_ESSAY"
                      ? "bg-brand-50 text-brand-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Livres & Essais
                </button>
                <button
                  onClick={() => setFilterParam("type", "HISTORICAL_ARCHIVE")}
                  className={`block w-full text-left px-2 py-1 rounded ${
                    typeFilter === "HISTORICAL_ARCHIVE"
                      ? "bg-brand-50 text-brand-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Archives historiques
                </button>
                <button
                  onClick={() => setFilterParam("type", "REPORT_STUDY")}
                  className={`block w-full text-left px-2 py-1 rounded ${
                    typeFilter === "REPORT_STUDY"
                      ? "bg-brand-50 text-brand-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Rapports & Études
                </button>
              </div>
            </div>

            {/* Access Level Filter */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <label className="text-xs font-semibold text-slate-700 block">
                Niveau d&apos;accès
              </label>
              <div className="space-y-1 text-xs">
                <button
                  onClick={() => setFilterParam("access", "")}
                  className={`block w-full text-left px-2 py-1 rounded ${
                    !accessFilter
                      ? "bg-brand-50 text-brand-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Tous
                </button>
                <button
                  onClick={() => setFilterParam("access", "OPEN_ACCESS")}
                  className={`block w-full text-left px-2 py-1 rounded ${
                    accessFilter === "OPEN_ACCESS"
                      ? "bg-brand-50 text-brand-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Accès libre
                </button>
                <button
                  onClick={() =>
                    setFilterParam("access", "ONLINE_READING_ONLY")
                  }
                  className={`block w-full text-left px-2 py-1 rounded ${
                    accessFilter === "ONLINE_READING_ONLY"
                      ? "bg-brand-50 text-brand-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Lecture en ligne seule
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Results List */}
        <main className="md:col-span-3 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-200">
            <span>
              {loading
                ? "Recherche en cours..."
                : `${total} document${total > 1 ? "s" : ""} trouvé${total > 1 ? "s" : ""}`}
            </span>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-5 bg-white border border-slate-200 rounded animate-pulse space-y-3"
                >
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                  <div className="h-12 bg-slate-50 rounded" />
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-16 bg-white border border-slate-200 rounded p-8 space-y-3">
              <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
              <h3 className="font-serif font-bold text-base text-slate-800">
                Aucun document ne correspond à votre recherche
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Essayez d&apos;élargir vos termes de recherche ou de retirer
                certains filtres.
              </p>
              <div className="pt-2">
                <Button
                  variant="outline"
                  onClick={() => router.push("/recherche")}
                >
                  Réinitialiser la recherche
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((doc) => (
                <Card
                  key={doc.id}
                  className="p-5 hover:shadow-xs transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <Badge variant="default">{doc.type}</Badge>
                        <Badge variant="neutral">{doc.publicationYear}</Badge>
                        <Badge
                          variant={
                            doc.accessLevel === "OPEN_ACCESS"
                              ? "success"
                              : "neutral"
                          }
                        >
                          {doc.accessLevel === "OPEN_ACCESS"
                            ? "Accès libre"
                            : "Lecture seule"}
                        </Badge>
                      </div>

                      <h3 className="font-serif font-bold text-base text-slate-950 hover:text-brand-900 transition-colors">
                        <Link
                          href={`/documents/${doc.slug || doc.permanentIdentifier}`}
                        >
                          {doc.title}
                        </Link>
                      </h3>

                      <p className="text-xs text-slate-600 font-medium">
                        {doc.contributors && doc.contributors.length > 0
                          ? doc.contributors.map((c: any) => c.name).join(", ")
                          : "Auteur"}
                        {doc.institutionName ? ` — ${doc.institutionName}` : ""}
                      </p>

                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {doc.abstract}
                      </p>
                    </div>

                    <div className="shrink-0 pt-2 sm:pt-0">
                      <Link
                        href={`/documents/${doc.slug || doc.permanentIdentifier}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-900 hover:underline"
                      >
                        <span>Consulter</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto p-8 text-xs text-slate-500">
          Chargement...
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
