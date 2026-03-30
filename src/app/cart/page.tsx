"use client";

import Link from "next/link";
import { Trash2, Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart, useUpdateCartItem, useRemoveCartItem } from "@/hooks/useCart";
import { EvidenceBadge } from "@/components/product/EvidenceBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function formatPrice(price: number): string {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

export default function CartPage() {
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="mb-6 text-xl font-bold">장바구니</h1>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  const items = cart?.items ?? [];
  const totalAmount = cart?.totalAmount ?? 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-6 text-xl font-bold">장바구니</h1>

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <ShoppingCart className="mx-auto mb-4 h-12 w-12 text-slate-300" />
          <p className="text-muted-foreground">장바구니가 비어있습니다.</p>
          <Link href="/">
            <Button variant="outline" className="mt-4">
              쇼핑하러 가기
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {items.map((item) => (
              <Card key={item.id}>
                <CardContent className="flex items-center gap-4 p-4">
                  {/* Product info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${item.productId}`}
                      className="text-sm font-semibold hover:underline"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {item.product.brand}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <EvidenceBadge level={item.product.evidenceLevel} />
                      <span className="text-sm font-bold">
                        {formatPrice(item.product.price)}
                      </span>
                    </div>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon-sm"
                      onClick={() =>
                        updateItem.mutate({
                          itemId: item.id,
                          quantity: Math.max(1, item.quantity - 1),
                        })
                      }
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      onClick={() =>
                        updateItem.mutate({
                          itemId: item.id,
                          quantity: item.quantity + 1,
                        })
                      }
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>

                  {/* Subtotal + delete */}
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-sm font-bold">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => removeItem.mutate(item.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Separator className="my-6" />

          {/* Summary */}
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold">합계</span>
            <span className="text-xl font-bold text-emerald-600">
              {formatPrice(totalAmount)}
            </span>
          </div>

          <Link href="/checkout">
            <Button
              size="lg"
              className="mt-4 w-full bg-emerald-600 text-white hover:bg-emerald-700"
            >
              결제하기 ({items.length}개 상품)
            </Button>
          </Link>
        </>
      )}
    </div>
  );
}
