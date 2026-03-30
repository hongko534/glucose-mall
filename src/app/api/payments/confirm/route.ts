import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// 토스페이먼츠 테스트 시크릿 키
const TOSS_SECRET_KEY = "test_sk_zXLkKEypNArWmo50nX3lmeaxYG5R";

export async function POST(request: NextRequest) {
  try {
    const { paymentKey, orderId, amount } = await request.json();

    if (!paymentKey || !orderId || !amount) {
      return NextResponse.json(
        { error: "paymentKey, orderId, amount are required" },
        { status: 400 }
      );
    }

    // 주문 조회하여 금액 검증
    const [order] = db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .all();

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    if (order.totalAmount !== amount) {
      return NextResponse.json(
        { error: "Amount mismatch" },
        { status: 400 }
      );
    }

    // 토스페이먼츠 승인 API 호출
    const encryptedSecretKey = Buffer.from(TOSS_SECRET_KEY + ":").toString("base64");

    const tossResponse = await fetch(
      "https://api.tosspayments.com/v1/payments/confirm",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${encryptedSecretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ paymentKey, orderId, amount }),
      }
    );

    const tossResult = await tossResponse.json();

    if (!tossResponse.ok) {
      console.error("Toss confirm error:", tossResult);
      return NextResponse.json(
        {
          error: tossResult.message || "Payment confirmation failed",
          code: tossResult.code,
        },
        { status: 400 }
      );
    }

    // 결제 성공 → 주문 상태 업데이트
    const now = new Date().toISOString();
    db.update(orders)
      .set({
        status: "confirmed",
        updatedAt: now,
      })
      .where(eq(orders.id, orderId))
      .run();

    return NextResponse.json({
      success: true,
      orderId,
      paymentKey,
      method: tossResult.method,
      totalAmount: tossResult.totalAmount,
    });
  } catch (error) {
    console.error("POST /api/payments/confirm error:", error);
    return NextResponse.json(
      { error: "Payment confirmation failed", details: String(error) },
      { status: 500 }
    );
  }
}
