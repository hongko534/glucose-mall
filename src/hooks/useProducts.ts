"use client";

import { useQuery } from "@tanstack/react-query";
import type { Product, ProductSummary, PaginatedResponse, ProductListParams } from "@/types";

function buildQueryString(params: ProductListParams): string {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.pageSize) searchParams.set("pageSize", String(params.pageSize));
  if (params.categoryId) searchParams.set("categoryId", params.categoryId);
  if (params.type) searchParams.set("type", params.type);
  if (params.evidenceLevel) searchParams.set("evidenceLevel", params.evidenceLevel);
  if (params.minPrice) searchParams.set("minPrice", String(params.minPrice));
  if (params.maxPrice) searchParams.set("maxPrice", String(params.maxPrice));
  if (params.sort) searchParams.set("sort", params.sort);
  if (params.q) searchParams.set("q", params.q);
  return searchParams.toString();
}

async function fetchProducts(params: ProductListParams = {}): Promise<PaginatedResponse<ProductSummary>> {
  const qs = buildQueryString(params);
  const res = await fetch(`/api/products${qs ? `?${qs}` : ""}`);
  if (!res.ok) throw new Error("제품 목록을 불러올 수 없습니다.");
  return res.json();
}

async function fetchProduct(id: string): Promise<Product> {
  const res = await fetch(`/api/products/${id}`);
  if (!res.ok) throw new Error("제품 정보를 불러올 수 없습니다.");
  return res.json();
}

export function useProducts(params: ProductListParams = {}) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => fetchProducts(params),
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id),
    enabled: !!id,
  });
}
