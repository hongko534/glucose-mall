"use client";

import { useMutation } from "@tanstack/react-query";
import type { Order, OrderCreateRequest } from "@/types";

async function createOrder(body: OrderCreateRequest): Promise<Order> {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("주문에 실패했습니다.");
  return res.json();
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: createOrder,
  });
}
