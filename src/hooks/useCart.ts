"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { CartItem, CartAddRequest, CartUpdateRequest } from "@/types";

interface CartResponse {
  items: CartItem[];
  totalAmount: number;
  itemCount: number;
}

async function fetchCart(): Promise<CartResponse> {
  const res = await fetch("/api/cart");
  if (!res.ok) throw new Error("장바구니를 불러올 수 없습니다.");
  return res.json();
}

async function addToCart(body: CartAddRequest): Promise<CartItem> {
  const res = await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("장바구니에 추가할 수 없습니다.");
  return res.json();
}

async function updateCartItem(itemId: string, body: CartUpdateRequest): Promise<CartItem> {
  const res = await fetch(`/api/cart/${itemId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("수량을 변경할 수 없습니다.");
  return res.json();
}

async function removeCartItem(itemId: string): Promise<void> {
  const res = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
  if (!res.ok) throw new Error("장바구니에서 삭제할 수 없습니다.");
}

export function useCart() {
  return useQuery({
    queryKey: ["cart"],
    queryFn: fetchCart,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addToCart,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      updateCartItem(itemId, { quantity }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });
}
