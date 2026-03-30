"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search as SearchIcon } from "lucide-react";
import { useSearch } from "@/hooks/useSearch";
import { ProductCard } from "@/components/product/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { EvidenceLevel } from "@/types";

const sortOptions = [
  { value: "recommendation", label: "추천순" },
  { value: "price_asc", label: "가격 낮은순" },
  { value: "price_desc", label: "가격 높은순" },
  { value: "rating", label: "평점순" },
] as const;

const evidenceLevels: EvidenceLevel[] = ["high", "medium", "low"];
const evidenceLabels: Record<EvidenceLevel, string> = {
  high: "높은 근거",
  medium: "중간 근거",
  low: "낮은 근거",
};

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-6"><div className="h-96 animate-pulse rounded-xl bg-slate-200" /></div>}>
      <SearchPageContent />
    </Suspense>
  );
}

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const q = searchParams.get("q") ?? "";
  const sort = (searchParams.get("sort") ?? "recommendation") as typeof sortOptions[number]["value"];
  const evidenceLevel = searchParams.get("evidenceLevel") as EvidenceLevel | null;

  const { data, isLoading } = useSearch({
    q,
    sort,
    evidenceLevel: evidenceLevel ?? undefined,
  });

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/search?${params.toString()}`);
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newQ = (formData.get("q") as string)?.trim();
    if (newQ !== undefined) {
      setParam("q", newQ || null);
    }
  }

  // Highlight search term in text
  function highlightText(text: string, term: string) {
    if (!term) return text;
    const parts = text.split(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === term.toLowerCase() ? (
        <mark key={i} className="bg-amber-200 px-0.5 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* Search bar */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative max-w-lg">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="제품명, 성분, 카테고리 검색..."
            className="pl-10 h-10"
          />
        </div>
      </form>

      <p className="mb-4 text-sm text-muted-foreground">
        {q ? (
          <>
            &ldquo;<strong>{q}</strong>&rdquo; 검색 결과
            {data ? ` (${data.total}건)` : ""}
          </>
        ) : (
          <>전체 제품{data ? ` (${data.total}건)` : ""}</>
        )}
      </p>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select
          value={sort}
          onChange={(e) => setParam("sort", e.target.value)}
          className="rounded-lg border bg-white px-3 py-1.5 text-sm"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="flex gap-1">
          <Button
            variant={evidenceLevel === null ? "default" : "outline"}
            size="sm"
            onClick={() => setParam("evidenceLevel", null)}
          >
            전체
          </Button>
          {evidenceLevels.map((level) => (
            <Button
              key={level}
              variant={evidenceLevel === level ? "default" : "outline"}
              size="sm"
              onClick={() =>
                setParam("evidenceLevel", evidenceLevel === level ? null : level)
              }
            >
              {evidenceLabels[level]}
            </Button>
          ))}
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {data?.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {data?.items.length === 0 && (
            <p className="col-span-full py-12 text-center text-muted-foreground">
              {q ? "검색 결과가 없습니다. 다른 검색어를 시도해보세요." : "해당 조건의 제품이 없습니다."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
