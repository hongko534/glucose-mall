"use client";

import { Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useCategoryProducts } from "@/hooks/useCategories";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { EvidenceBadge } from "@/components/product/EvidenceBadge";
import type { EvidenceLevel } from "@/types";

const sortOptions = [
  { value: "recommendation", label: "추천순" },
  { value: "price_asc", label: "가격 낮은순" },
  { value: "price_desc", label: "가격 높은순" },
  { value: "rating", label: "평점순" },
  { value: "review_count", label: "리뷰 많은순" },
] as const;

const evidenceLevels: EvidenceLevel[] = ["high", "medium", "low"];

export default function CategoryPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-6"><div className="h-96 animate-pulse rounded-xl bg-slate-200" /></div>}>
      <CategoryPageContent />
    </Suspense>
  );
}

function CategoryPageContent() {
  const { slug } = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const sort = (searchParams.get("sort") ?? "recommendation") as typeof sortOptions[number]["value"];
  const evidenceLevel = searchParams.get("evidenceLevel") as EvidenceLevel | null;

  const { data, isLoading } = useCategoryProducts(slug, {
    sort,
    evidenceLevel: evidenceLevel ?? undefined,
  });

  const category = data?.category;
  const products = data?.products;

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/category/${slug}?${params.toString()}`);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold sm:text-2xl">
          {category?.name ?? slug}
        </h1>
        {category && (
          <div className="mt-2 flex items-center gap-2">
            <EvidenceBadge level={category.evidenceLevel} />
            <span className="text-sm text-muted-foreground">
              {category.productCount}개 제품
            </span>
          </div>
        )}
        {category?.description && (
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {category.description}
          </p>
        )}
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {/* Sort */}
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

        {/* Evidence filter */}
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
              {level === "high" ? "높은 근거" : level === "medium" ? "중간 근거" : "낮은 근거"}
            </Button>
          ))}
        </div>
      </div>

      {/* Products */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products?.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {products?.items.length === 0 && (
            <p className="col-span-full py-12 text-center text-muted-foreground">
              해당 조건의 제품이 없습니다.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
