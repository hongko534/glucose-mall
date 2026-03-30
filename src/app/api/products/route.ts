import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { products, categories } from "@/lib/db/schema";
import { eq, and, gte, lte, like, sql, asc, desc } from "drizzle-orm";
import type { ProductSummary, PaginatedResponse, CategoryType, EvidenceLevel } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "12")));
    const categoryId = searchParams.get("categoryId");
    const type = searchParams.get("type") as CategoryType | null;
    const evidenceLevel = searchParams.get("evidenceLevel") as EvidenceLevel | null;
    const minPrice = searchParams.get("minPrice") ? parseInt(searchParams.get("minPrice")!) : null;
    const maxPrice = searchParams.get("maxPrice") ? parseInt(searchParams.get("maxPrice")!) : null;
    const sort = searchParams.get("sort") || "recommendation";
    const q = searchParams.get("q");

    const conditions = [];

    if (categoryId) {
      conditions.push(eq(products.categoryId, categoryId));
    }
    if (type) {
      conditions.push(eq(categories.type, type));
    }
    if (evidenceLevel) {
      conditions.push(eq(categories.evidenceLevel, evidenceLevel));
    }
    if (minPrice !== null) {
      conditions.push(gte(products.price, minPrice));
    }
    if (maxPrice !== null) {
      conditions.push(lte(products.price, maxPrice));
    }
    if (q) {
      conditions.push(
        sql`(${products.name} LIKE ${"%" + q + "%"} OR ${products.brand} LIKE ${"%" + q + "%"} OR ${products.keyIngredients} LIKE ${"%" + q + "%"} OR ${categories.name} LIKE ${"%" + q + "%"})`
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    let orderBy;
    switch (sort) {
      case "price_asc":
        orderBy = asc(products.price);
        break;
      case "price_desc":
        orderBy = desc(products.price);
        break;
      case "rating":
        orderBy = desc(products.rating);
        break;
      case "review_count":
        orderBy = desc(products.reviewCount);
        break;
      case "recommendation":
      default:
        orderBy = desc(products.recommendationScore);
        break;
    }

    const baseQuery = db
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
        categoryName: categories.name,
        categoryType: categories.type,
        evidenceLevel: categories.evidenceLevel,
        certification: products.certification,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id));

    const filteredQuery = where ? baseQuery.where(where) : baseQuery;

    // Count total
    const countResult = db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id));
    const countFiltered = where ? countResult.where(where) : countResult;
    const [{ count: total }] = countFiltered.all();

    const items = filteredQuery
      .orderBy(orderBy)
      .limit(pageSize)
      .offset((page - 1) * pageSize)
      .all() as ProductSummary[];

    const response: PaginatedResponse<ProductSummary> = {
      items,
      total,
      page,
      pageSize,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products", details: String(error) },
      { status: 500 }
    );
  }
}
