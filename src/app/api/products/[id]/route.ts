import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { products, categories } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { Product } from "@/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const result = db
      .select({
        id: products.id,
        name: products.name,
        brand: products.brand,
        price: products.price,
        currency: products.currency,
        rating: products.rating,
        reviewCount: products.reviewCount,
        keyIngredients: products.keyIngredients,
        certification: products.certification,
        purchaseUrls: products.purchaseUrls,
        recommendationScore: products.recommendationScore,
        recommendationReason: products.recommendationReason,
        cautions: products.cautions,
        categoryId: products.categoryId,
        categoryName: categories.name,
        categoryType: categories.type,
        evidenceLevel: categories.evidenceLevel,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.id, id))
      .get();

    if (!result) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // Parse purchaseUrls from JSON string
    const product = {
      ...result,
      currency: result.currency as Product["currency"],
      purchaseUrls: JSON.parse(result.purchaseUrls) as string[],
    };

    return NextResponse.json(product);
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch product", details: String(error) },
      { status: 500 }
    );
  }
}
