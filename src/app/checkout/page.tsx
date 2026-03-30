"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CreditCard, ShieldCheck } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useCreateOrder } from "@/hooks/useOrders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

// 토스페이먼츠 테스트 클라이언트 키
const TOSS_CLIENT_KEY = "test_ck_D5GePWvyJnrK0W0k6q8gmeYblrqG";

function formatPrice(price: number): string {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: cart, isLoading } = useCart();
  const createOrder = useCreateOrder();
  const [isPaymentReady, setIsPaymentReady] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const paymentWidgetRef = useRef<any>(null);
  const paymentMethodWidgetRef = useRef<any>(null);

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    shippingAddress: "",
  });

  const items = cart?.items ?? [];
  const totalAmount = cart?.totalAmount ?? 0;

  // 토스 결제 위젯 초기화
  useEffect(() => {
    if (totalAmount <= 0) return;

    const script = document.createElement("script");
    script.src = "https://js.tosspayments.com/v2/standard";
    script.async = true;
    script.onload = async () => {
      try {
        // @ts-expect-error - TossPayments is loaded from script
        const tossPayments = TossPayments(TOSS_CLIENT_KEY);
        const widgets = tossPayments.widgets({ customerKey: "ANONYMOUS" });
        paymentWidgetRef.current = widgets;

        await widgets.setAmount({ currency: "KRW", value: totalAmount });

        await widgets.renderPaymentMethods({
          selector: "#payment-method",
          variantKey: "DEFAULT",
        });
        paymentMethodWidgetRef.current = true;

        await widgets.renderAgreement({
          selector: "#payment-agreement",
          variantKey: "AGREEMENT",
        });

        setIsPaymentReady(true);
      } catch (err) {
        console.error("Toss widget init error:", err);
        setPaymentError("결제 위젯을 불러오지 못했습니다.");
      }
    };
    document.head.appendChild(script);

    return () => {
      // Cleanup script
      const existingScript = document.querySelector(
        'script[src="https://js.tosspayments.com/v2/standard"]'
      );
      if (existingScript) existingScript.remove();
    };
  }, [totalAmount]);

  // 금액 변경 시 위젯 업데이트
  useEffect(() => {
    if (paymentWidgetRef.current && totalAmount > 0) {
      paymentWidgetRef.current.setAmount({ currency: "KRW", value: totalAmount });
    }
  }, [totalAmount]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName || !form.customerEmail || !form.shippingAddress) {
      setPaymentError("모든 주문자 정보를 입력해주세요.");
      return;
    }
    if (!paymentWidgetRef.current) {
      setPaymentError("결제 위젯이 준비되지 않았습니다.");
      return;
    }

    setIsProcessing(true);
    setPaymentError(null);

    try {
      // 1. 주문 생성 (pending 상태)
      const order = await createOrder.mutateAsync(form);

      // 2. 토스 결제 요청
      await paymentWidgetRef.current.requestPayment({
        orderId: order.id,
        orderName:
          items.length === 1
            ? items[0].product.name
            : `${items[0].product.name} 외 ${items.length - 1}건`,
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        successUrl: `${window.location.origin}/checkout/success`,
        failUrl: `${window.location.origin}/checkout/fail`,
      });
    } catch (err: any) {
      // 사용자가 결제를 취소한 경우
      if (err?.code === "USER_CANCEL") {
        setPaymentError("결제가 취소되었습니다.");
      } else {
        setPaymentError(err?.message || "결제 중 오류가 발생했습니다.");
      }
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-muted-foreground">장바구니가 비어있습니다.</p>
        <Link href="/">
          <Button variant="outline" className="mt-4">
            쇼핑하러 가기
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <Link
        href="/cart"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        장바구니로 돌아가기
      </Link>

      <h1 className="mb-6 text-xl font-bold">결제</h1>

      <form onSubmit={handlePayment} className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Left column */}
        <div className="space-y-4">
          {/* Customer info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">주문자 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium">이름</label>
                <Input
                  name="customerName"
                  value={form.customerName}
                  onChange={handleChange}
                  placeholder="홍길동"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">이메일</label>
                <Input
                  name="customerEmail"
                  type="email"
                  value={form.customerEmail}
                  onChange={handleChange}
                  placeholder="email@example.com"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">배송 주소</label>
                <Input
                  name="shippingAddress"
                  value={form.shippingAddress}
                  onChange={handleChange}
                  placeholder="서울시 강남구..."
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Toss Payment Widget */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-4 w-4" />
                결제 수단
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div id="payment-method" className="min-h-[200px]" />
              <div id="payment-agreement" className="mt-2" />
              {!isPaymentReady && !paymentError && (
                <div className="flex h-48 items-center justify-center">
                  <div className="text-sm text-muted-foreground">결제 위젯 로딩 중...</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column - Order summary */}
        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="text-base">주문 요약</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="flex-1 truncate pr-2">
                    {item.product.name} x{item.quantity}
                  </span>
                  <span className="shrink-0 font-medium">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}

              <Separator />

              <div className="flex justify-between font-bold">
                <span>합계</span>
                <span className="text-emerald-600">{formatPrice(totalAmount)}</span>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
                disabled={!isPaymentReady || isProcessing}
              >
                {isProcessing
                  ? "결제 진행 중..."
                  : `${formatPrice(totalAmount)} 결제하기`}
              </Button>

              {paymentError && (
                <p className="text-center text-sm text-destructive">{paymentError}</p>
              )}

              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <ShieldCheck className="h-3 w-3" />
                <span>토스페이먼츠 안전결제</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
