import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import type { Category, ProductSummary, PaginatedResponse } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "12")));

    // Get category
    const category = db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        type: categories.type,
        description: categories.description,
        evidenceLevel: categories.evidenceLevel,
        productCount: sql<number>`(SELECT count(*) FROM products WHERE category_id = ${categories.id})`,
      })
      .from(categories)
      .where(eq(categories.slug, slug))
      .get() as Category | undefined;

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // Count products in category
    const [{ count: total }] = db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(eq(products.categoryId, category.id))
      .all();

    // Get products
    const items = db
      .select({
        id: products.id,
        name: products.name,
        brand: products.brand,
        price: products.price,
        currency: products.currency,
        rating: products.rating,
        reviewCount: products.reviewCount,
        recommendationScore: products.recommendationScore,
        categoryId: products.categoryId,
        categoryName: sql<string>`${category.name}`,
        categoryType: sql<string>`${category.type}`,
        evidenceLevel: sql<string>`${category.evidenceLevel}`,
        certification: products.certification,
      })
      .from(products)
      .where(eq(products.categoryId, category.id))
      .orderBy(desc(products.recommendationScore))
      .limit(pageSize)
      .offset((page - 1) * pageSize)
      .all() as ProductSummary[];

    const productResponse: PaginatedResponse<ProductSummary> = {
      items,
      total,
      page,
      pageSize,
    };

    return NextResponse.json({ category, products: productResponse });
  } catch (error) {
    console.error("GET /api/categories/[slug] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch category", details: String(error) },
      { status: 500 }
    );
  }
}
