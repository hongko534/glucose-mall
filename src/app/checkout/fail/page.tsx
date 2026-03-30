"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PaymentFailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16">
          <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <PaymentFailContent />
    </Suspense>
  );
}

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const message = searchParams.get("message");

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <XCircle className="mx-auto mb-4 h-16 w-16 text-red-500" />
      <h1 className="text-2xl font-bold">결제에 실패했습니다</h1>
      <p className="mt-2 text-muted-foreground">
        {message || "결제 처리 중 문제가 발생했습니다."}
      </p>
      {code && (
        <p className="mt-2 text-xs text-muted-foreground">
          오류 코드: {code}
        </p>
      )}

      <div className="mt-6 flex justify-center gap-3">
        <Link href="/checkout">
          <Button className="bg-emerald-600 text-white hover:bg-emerald-700">
            다시 시도하기
          </Button>
        </Link>
        <Link href="/cart">
          <Button variant="outline">장바구니로 돌아가기</Button>
        </Link>
      </div>
    </div>
  );
}
