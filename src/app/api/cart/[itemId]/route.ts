import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cartItems, products, categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { CartItem, ProductSummary } from "@/types";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await params;
    const body = await request.json();
    const { quantity } = body;

    if (!quantity || quantity < 1) {
      return NextResponse.json(
        { error: "quantity (>= 1) is required" },
        { status: 400 }
      );
    }

    const existing = db
      .select()
      .from(cartItems)
      .where(eq(cartItems.id, itemId))
      .get();

    if (!existing) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 }
      );
    }

    db.update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, itemId))
      .run();

    const product = db
      .select()
      .from(products)
      .where(eq(products.id, existing.productId))
      .get()!;

    const cat = db
      .select()
      .from(categories)
      .where(eq(categories.id, product.categoryId))
      .get()!;

    const cartItem: CartItem = {
      id: existing.id,
      productId: existing.productId,
      quantity,
      addedAt: existing.addedAt,
      product: {
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        currency: product.currency as ProductSummary["currency"],
        rating: product.rating,
        reviewCount: product.reviewCount,
        recommendationScore: product.recommendationScore,
        categoryId: product.categoryId,
        categoryName: cat.name,
        categoryType: cat.type as ProductSummary["categoryType"],
        evidenceLevel: cat.evidenceLevel as ProductSummary["evidenceLevel"],
        certification: product.certification,
      },
    };

    return NextResponse.json(cartItem);
  } catch (error) {
    console.error("PATCH /api/cart/[itemId] error:", error);
    return NextResponse.json(
      { error: "Failed to update cart item", details: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await params;

    const existing = db
      .select()
      .from(cartItems)
      .where(eq(cartItems.id, itemId))
      .get();

    if (!existing) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 }
      );
    }

    db.delete(cartItems).where(eq(cartItems.id, itemId)).run();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/cart/[itemId] error:", error);
    return NextResponse.json(
      { error: "Failed to delete cart item", details: String(error) },
      { status: 500 }
    );
  }
}
