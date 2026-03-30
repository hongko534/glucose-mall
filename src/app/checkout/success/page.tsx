"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-emerald-500" />
          <p className="mt-4 text-muted-foreground">결제 확인 중...</p>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const paymentKey = searchParams.get("paymentKey");
  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");

  const [status, setStatus] = useState<"confirming" | "success" | "error">("confirming");
  const [errorMessage, setErrorMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  useEffect(() => {
    if (!paymentKey || !orderId || !amount) {
      setStatus("error");
      setErrorMessage("결제 정보가 올바르지 않습니다.");
      return;
    }

    // 서버에 결제 승인 요청
    fetch("/api/payments/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paymentKey,
        orderId,
        amount: Number(amount),
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setStatus("success");
          setPaymentMethod(data.method || "");
        } else {
          setStatus("error");
          setErrorMessage(data.error || "결제 승인에 실패했습니다.");
        }
      })
      .catch(() => {
        setStatus("error");
        setErrorMessage("결제 승인 중 오류가 발생했습니다.");
      });
  }, [paymentKey, orderId, amount]);

  if (status === "confirming") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Loader2 className="mx-auto h-12 w-12 animate-spin text-emerald-500" />
        <p className="mt-4 text-lg font-semibold">결제 승인 중...</p>
        <p className="mt-2 text-sm text-muted-foreground">잠시만 기다려주세요.</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <span className="text-2xl">!</span>
        </div>
        <h1 className="text-2xl font-bold">결제 승인 실패</h1>
        <p className="mt-2 text-muted-foreground">{errorMessage}</p>
        <Link href="/cart">
          <Button variant="outline" className="mt-6">
            장바구니로 돌아가기
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <CheckCircle className="mx-auto mb-4 h-16 w-16 text-emerald-500" />
      <h1 className="text-2xl font-bold">결제가 완료되었습니다</h1>
      <p className="mt-2 text-muted-foreground">주문해주셔서 감사합니다.</p>

      <div className="mt-6 space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">주문번호</span>
          <span className="font-mono font-semibold">{orderId}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">결제 금액</span>
          <span className="font-semibold text-emerald-600">
            {Number(amount).toLocaleString("ko-KR")}원
          </span>
        </div>
        {paymentMethod && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">결제 수단</span>
            <span>{paymentMethod}</span>
          </div>
        )}
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        주문 확인 이메일이 발송됩니다.
      </p>

      <Link href="/">
        <Button className="mt-6 bg-emerald-600 text-white hover:bg-emerald-700">
          쇼핑 계속하기
        </Button>
      </Link>
    </div>
  );
}
