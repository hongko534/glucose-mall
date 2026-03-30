"use client";

import { useQuery } from "@tanstack/react-query";
import type { ProductSummary, PaginatedResponse, ProductListParams } from "@/types";

async function searchProducts(params: ProductListParams): Promise<PaginatedResponse<ProductSummary>> {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set("q", params.q);
  if (params.page) searchParams.set("page", String(params.page));
  if (params.pageSize) searchParams.set("pageSize", String(params.pageSize));
  if (params.categoryId) searchParams.set("categoryId", params.categoryId);
  if (params.evidenceLevel) searchParams.set("evidenceLevel", params.evidenceLevel);
  if (params.minPrice) searchParams.set("minPrice", String(params.minPrice));
  if (params.maxPrice) searchParams.set("maxPrice", String(params.maxPrice));
  if (params.sort) searchParams.set("sort", params.sort);
  const qs = searchParams.toString();
  const res = await fetch(`/api/search${qs ? `?${qs}` : ""}`);
  if (!res.ok) throw new Error("검색에 실패했습니다.");
  return res.json();
}

export function useSearch(params: ProductListParams) {
  return useQuery({
    queryKey: ["search", params],
    queryFn: () => searchProducts(params),
  });
}
