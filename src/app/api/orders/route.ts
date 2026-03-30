import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orders, cartItems, products } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { Order, OrderItem } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerName, customerEmail, shippingAddress } = body;

    if (!customerName || !customerEmail || !shippingAddress) {
      return NextResponse.json(
        { error: "customerName, customerEmail, and shippingAddress are required" },
        { status: 400 }
      );
    }

    // Get cart items
    const cartRows = db
      .select({
        cartId: cartItems.id,
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        productName: products.name,
        productPrice: products.price,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .all();

    if (cartRows.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty" },
        { status: 400 }
      );
    }

    const orderItems: OrderItem[] = cartRows.map((row) => ({
      productId: row.productId,
      productName: row.productName,
      price: row.productPrice,
      quantity: row.quantity,
    }));

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const id = `order-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();

    db.insert(orders)
      .values({
        id,
        items: JSON.stringify(orderItems),
        totalAmount,
        status: "pending",
        customerName,
        customerEmail,
        shippingAddress,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    // Clear cart
    for (const row of cartRows) {
      db.delete(cartItems).where(eq(cartItems.id, row.cartId)).run();
    }

    const order: Order = {
      id,
      items: orderItems,
      totalAmount,
      status: "pending",
      customerName,
      customerEmail,
      shippingAddress,
      createdAt: now,
      updatedAt: now,
    };

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to create order", details: String(error) },
      { status: 500 }
    );
  }
}
