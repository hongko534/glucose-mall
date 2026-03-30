import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cartItems, products, categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { CartItem, ProductSummary } from "@/types";

export async function GET() {
  try {
    const rows = db
      .select({
        id: cartItems.id,
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        addedAt: cartItems.addedAt,
        // product fields
        productName: products.name,
        productBrand: products.brand,
        productPrice: products.price,
        productCurrency: products.currency,
        productRating: products.rating,
        productReviewCount: products.reviewCount,
        productRecommendationScore: products.recommendationScore,
        productCategoryId: products.categoryId,
        productCertification: products.certification,
        categoryName: categories.name,
        categoryType: categories.type,
        evidenceLevel: categories.evidenceLevel,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .all();

    const items: CartItem[] = rows.map((row) => ({
      id: row.id,
      productId: row.productId,
      quantity: row.quantity,
      addedAt: row.addedAt,
      product: {
        id: row.productId,
        name: row.productName,
        brand: row.productBrand,
        price: row.productPrice,
        currency: row.productCurrency as ProductSummary["currency"],
        rating: row.productRating,
        reviewCount: row.productReviewCount,
        recommendationScore: row.productRecommendationScore,
        categoryId: row.productCategoryId,
        categoryName: row.categoryName,
        categoryType: row.categoryType as ProductSummary["categoryType"],
        evidenceLevel: row.evidenceLevel as ProductSummary["evidenceLevel"],
        certification: row.productCertification,
      },
    }));

    const totalAmount = items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    return NextResponse.json({ items, totalAmount, itemCount: items.length });
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart", details: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, quantity } = body;

    if (!productId || !quantity || quantity < 1) {
      return NextResponse.json(
        { error: "productId and quantity (>= 1) are required" },
        { status: 400 }
      );
    }

    // Verify product exists
    const product = db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .get();

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // Check if already in cart
    const existing = db
      .select()
      .from(cartItems)
      .where(eq(cartItems.productId, productId))
      .get();

    if (existing) {
      // Update quantity
      db.update(cartItems)
        .set({ quantity: existing.quantity + quantity })
        .where(eq(cartItems.id, existing.id))
        .run();

      const updated = db
        .select()
        .from(cartItems)
        .where(eq(cartItems.id, existing.id))
        .get();

      const cat = db
        .select()
        .from(categories)
        .where(eq(categories.id, product.categoryId))
        .get()!;

      const cartItem: CartItem = {
        id: updated!.id,
        productId: updated!.productId,
        quantity: updated!.quantity,
        addedAt: updated!.addedAt,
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
    }

    // Create new cart item
    const id = `cart-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const addedAt = new Date().toISOString();

    db.insert(cartItems)
      .values({ id, productId, quantity, addedAt })
      .run();

    const cat = db
      .select()
      .from(categories)
      .where(eq(categories.id, product.categoryId))
      .get()!;

    const cartItem: CartItem = {
      id,
      productId,
      quantity,
      addedAt,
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

    return NextResponse.json(cartItem, { status: 201 });
  } catch (error) {
    console.error("POST /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to add to cart", details: String(error) },
      { status: 500 }
    );
  }
}
