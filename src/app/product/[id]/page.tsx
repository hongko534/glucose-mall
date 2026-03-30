"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Star, ShieldCheck, AlertTriangle, ShoppingCart, ArrowLeft, ExternalLink, ChevronDown } from "lucide-react";
import { useProduct } from "@/hooks/useProducts";
import { useAddToCart } from "@/hooks/useCart";
import { EvidenceBadge } from "@/components/product/EvidenceBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import productImages from "@/../public/images/product-images.json";
import categoryImages from "@/../public/images/category-images.json";

import { useState, useRef, useEffect } from "react";

function formatPrice(price: number): string {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

function getStoreName(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace("www.", "");
    if (hostname.includes("coupang")) return "쿠팡";
    if (hostname.includes("naver") || hostname.includes("smartstore")) return "네이버";
    if (hostname.includes("gmarket")) return "G마켓";
    if (hostname.includes("11st")) return "11번가";
    if (hostname.includes("auction")) return "옥션";
    if (hostname.includes("amazon")) return "아마존";
    if (hostname.includes("oliveyoung")) return "올리브영";
    if (hostname.includes("iherb")) return "아이허브";
    return hostname.split(".")[0];
  } catch {
    return "구매처";
  }
}

function PurchaseButton({ urls }: { urls: string[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (urls.length === 1) {
    return (
      <Button
        size="lg"
        className="bg-amber-500 text-white hover:bg-amber-600"
        onClick={() => window.open(urls[0], "_blank", "noopener,noreferrer")}
      >
        <ExternalLink className="mr-2 h-4 w-4" />
        구매하기
      </Button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <Button
        size="lg"
        className="w-full bg-amber-500 text-white hover:bg-amber-600"
        onClick={() => setOpen((v) => !v)}
      >
        <ExternalLink className="mr-2 h-4 w-4" />
        구매하기
        <ChevronDown className="ml-2 h-4 w-4" />
      </Button>
      {open && (
        <div className="absolute left-0 right-0 z-10 mt-1 overflow-hidden rounded-lg border bg-white shadow-lg">
          {urls.map((url) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-amber-50"
              onClick={() => setOpen(false)}
            >
              <ExternalLink className="h-3.5 w-3.5 text-amber-600" />
              {getStoreName(url)}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading, error } = useProduct(id);
  const addToCart = useAddToCart();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6">
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-32 animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-muted-foreground">제품을 찾을 수 없습니다.</p>
        <Link href="/">
          <Button variant="outline" className="mt-4">
            홈으로 돌아가기
          </Button>
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart.mutate({ productId: product.id, quantity: 1 });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      {/* Back */}
      <Link
        href={`/category/${product.categoryId}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {product.categoryName}
      </Link>

      {/* Product header */}
      <div className="mb-6 grid gap-6 md:grid-cols-[1fr_1.2fr]">
        {/* Product image */}
        <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
          {((productImages as Record<string, string>)[product.id] || (categoryImages as Record<string, string>)[product.categoryId]) ? (
            <img
              src={(productImages as Record<string, string>)[product.id] || (categoryImages as Record<string, string>)[product.categoryId]}
              alt={product.name}
              className="h-full w-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                target.parentElement!.classList.add("flex", "items-center", "justify-center", "text-6xl", "text-slate-300");
                target.parentElement!.textContent = product.categoryType === "supplement" ? "💊" : "🔧";
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl text-slate-300">
              {product.categoryType === "supplement" ? "💊" : "🔧"}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <EvidenceBadge level={product.evidenceLevel} />
            <span className="text-xs text-muted-foreground">
              {product.categoryName}
            </span>
          </div>

          <h1 className="text-xl font-bold leading-tight sm:text-2xl">
            {product.name}
          </h1>
          <p className="text-sm text-muted-foreground">{product.brand}</p>

          <div className="flex items-center gap-1.5">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-sm text-muted-foreground">
              ({new Intl.NumberFormat("ko-KR").format(product.reviewCount)}개 리뷰)
            </span>
          </div>

          <p className="text-2xl font-bold text-slate-900">
            {formatPrice(product.price)}
          </p>

          {product.certification && (
            <div className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{product.certification}</span>
            </div>
          )}

          <Button
            size="lg"
            className="mt-2 bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={handleAddToCart}
            disabled={addToCart.isPending}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            {addToCart.isPending
              ? "담는 중..."
              : addToCart.isSuccess
                ? "담기 완료!"
                : "장바구니 담기"}
          </Button>

          {product.purchaseUrls && product.purchaseUrls.length > 0 && (
            <PurchaseButton urls={product.purchaseUrls} />
          )}
        </div>
      </div>

      <Separator className="my-6" />

      {/* Detailed sections */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Ingredients */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">주요 성분 / 사양</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{product.keyIngredients}</p>
          </CardContent>
        </Card>

        {/* Evidence */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              임상 근거
              <EvidenceBadge level={product.evidenceLevel} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              {product.evidenceLevel === "high" ? (
                <>
                  <strong className="text-emerald-700">높은 근거</strong> — 무작위 대조 시험(RCT) 또는 메타분석에서 혈당 조절 효과가 통계적으로 유의하게 입증되었거나, 식약처에서 기능성을 공식 인정한 성분입니다.
                </>
              ) : product.evidenceLevel === "medium" ? (
                <>
                  <strong className="text-amber-700">중간 근거</strong> — 관찰 연구, 소규모 임상시험, 또는 전통적 사용 경험에서 혈당 관련 효과가 보고되었으나, 대규모 RCT에 의한 확정적 근거는 아직 부족합니다.
                </>
              ) : (
                <>
                  <strong className="text-gray-600">낮은 근거</strong> — 동물실험 또는 시험관 연구 수준의 근거이거나, 간접적으로 혈당 관리에 도움될 수 있는 도구입니다. 추가 연구가 필요합니다.
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.certification || "임상 근거 정보가 제공되지 않았습니다."}
            </p>
          </CardContent>
        </Card>

        {/* Recommendation */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">추천 이유</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">
              {product.recommendationReason}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs text-muted-foreground">추천 점수</span>
              <div className="flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-2 rounded-full bg-emerald-500"
                  style={{ width: `${product.recommendationScore}%` }}
                />
              </div>
              <span className="text-xs font-semibold">
                {product.recommendationScore}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Cautions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-amber-600">
              <AlertTriangle className="h-4 w-4" />
              주의사항
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.cautions}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
