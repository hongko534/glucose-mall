"use client";

import { useQuery } from "@tanstack/react-query";
import type { Category, ProductSummary, PaginatedResponse, ProductListParams } from "@/types";

async function fetchCategories(): Promise<Category[]> {
  const res = await fetch("/api/categories");
  if (!res.ok) throw new Error("카테고리를 불러올 수 없습니다.");
  return res.json();
}

export interface CategoryProductsResponse {
  category: Category;
  products: PaginatedResponse<ProductSummary>;
}

async function fetchCategoryProducts(
  slug: string,
  params: Omit<ProductListParams, "categoryId"> = {}
): Promise<CategoryProductsResponse> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.pageSize) searchParams.set("pageSize", String(params.pageSize));
  if (params.evidenceLevel) searchParams.set("evidenceLevel", params.evidenceLevel);
  if (params.minPrice) searchParams.set("minPrice", String(params.minPrice));
  if (params.maxPrice) searchParams.set("maxPrice", String(params.maxPrice));
  if (params.sort) searchParams.set("sort", params.sort);
  const qs = searchParams.toString();
  const res = await fetch(`/api/categories/${slug}${qs ? `?${qs}` : ""}`);
  if (!res.ok) throw new Error("카테고리 제품을 불러올 수 없습니다.");
  return res.json();
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });
}

export function useCategoryProducts(
  slug: string,
  params: Omit<ProductListParams, "categoryId"> = {}
) {
  return useQuery({
    queryKey: ["categoryProducts", slug, params],
    queryFn: () => fetchCategoryProducts(slug, params),
    enabled: !!slug,
  });
}
