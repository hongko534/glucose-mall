"use client";

import Link from "next/link";
import { Pill, Dumbbell, ArrowRight } from "lucide-react";
import { useCategories } from "@/hooks/useCategories";
import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function HomePage() {
  const { data: categories, isLoading: catLoading } = useCategories();
  const { data: productsData, isLoading: prodLoading } = useProducts({
    sort: "recommendation",
    pageSize: 8,
  });

  const supplements = categories?.filter((c) => c.type === "supplement") ?? [];
  const devices = categories?.filter((c) => c.type === "device") ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* Hero */}
      <section
        className="relative mb-8 overflow-hidden rounded-2xl bg-white p-6 sm:p-10"
      >
        <img
          src="https://images.unsplash.com/photo-1486218119243-13883505764c?w=1920&h=600&fit=crop&crop=center&q=95&fm=webp"
          alt="건강한 젊은 남녀가 함께 달리는 모습"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-white/40 to-transparent" />
        <div className="relative z-10">
          <h1 className="text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
            혈당 관리,
            <br />
            근거 있는 제품만 모았습니다
          </h1>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            임상 연구와 전문가 검증을 거친 건강기능식품 및 건강 기기를
            <br className="hidden sm:block" />
            한곳에서 비교하고 구매하세요.
          </p>
          <Link href="/search?q=">
            <Button
              variant="secondary"
              size="lg"
              className="mt-4 bg-emerald-600 text-white hover:bg-emerald-700"
            >
              제품 둘러보기
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Category section */}
      <section className="mb-10">
        <h2 className="mb-4 text-lg font-bold">카테고리 탐색</h2>

        {catLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl bg-slate-200"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Type tabs */}
            <div id="supplements" className="mb-4 scroll-mt-20">
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                <Pill className="h-4 w-4" />
                건강기능식품
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {supplements.map((cat) => (
                  <Link key={cat.id} href={`/category/${cat.slug}`}>
                    <Card className="h-full transition-colors hover:border-emerald-300">
                      <CardContent className="flex flex-col gap-1 p-3">
                        <span className="text-sm font-medium">{cat.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {cat.productCount}개 제품
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>

            <div id="devices" className="scroll-mt-20">
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-amber-600">
                <Dumbbell className="h-4 w-4" />
                건강 기기
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {devices.map((cat) => (
                  <Link key={cat.id} href={`/category/${cat.slug}`}>
                    <Card className="h-full transition-colors hover:border-amber-300">
                      <CardContent className="flex flex-col gap-1 p-3">
                        <span className="text-sm font-medium">{cat.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {cat.productCount}개 제품
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}
      </section>

      {/* Popular products */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">인기 제품</h2>
          <Link
            href="/search?q="
            className="text-sm text-emerald-600 hover:underline"
          >
            전체 보기
          </Link>
        </div>

        {prodLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-xl bg-slate-200"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {productsData?.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
            {productsData?.items.length === 0 && (
              <p className="col-span-full py-12 text-center text-muted-foreground">
                등록된 제품이 없습니다.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
