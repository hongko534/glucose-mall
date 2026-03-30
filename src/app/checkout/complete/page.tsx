"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CheckoutCompletePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-12">
          <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <CheckoutCompleteContent />
    </Suspense>
  );
}

function CheckoutCompleteContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <CheckCircle className="mx-auto mb-4 h-16 w-16 text-emerald-500" />
      <h1 className="text-2xl font-bold">주문이 완료되었습니다</h1>
      <p className="mt-2 text-muted-foreground">
        주문해주셔서 감사합니다.
      </p>
      {orderId && (
        <p className="mt-3 rounded-lg bg-slate-100 px-4 py-2 text-sm">
          주문번호: <span className="font-mono font-semibold">{orderId}</span>
        </p>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        주문 확인 이메일이 발송됩니다. 배송 상태는 주문 내역에서 확인하실 수 있습니다.
      </p>
      <Link href="/">
        <Button className="mt-6 bg-emerald-600 text-white hover:bg-emerald-700">
          쇼핑 계속하기
        </Button>
      </Link>
    </div>
  );
}
