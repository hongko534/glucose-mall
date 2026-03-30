import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { products, categories } from "@/lib/db/schema";
import { eq, sql, desc } from "drizzle-orm";
import type { ProductSummary, PaginatedResponse } from "@/types";

// 유사어/오타 매핑 — 사용자가 흔히 입력하는 변형을 실제 제품 키워드로 매핑
const synonymMap: Record<string, string[]> = {
  "바나나": ["바나바"],
  "바나바나": ["바나바"],
  "비타민d": ["비타민", "비타민D"],
  "오메가3": ["오메가"],
  "omega3": ["오메가"],
  "omega-3": ["오메가"],
  "알파리포산": ["ALA", "알파리포산"],
  "ala": ["ALA", "알파리포산"],
  "식이섬유": ["식이섬유", "차전자피", "글루코만난"],
  "섬유질": ["식이섬유", "차전자피"],
  "유산균": ["프로바이오틱스"],
  "probiotics": ["프로바이오틱스"],
  "프로바이오틱": ["프로바이오틱스"],
  "시나몬": ["계피"],
  "cinnamon": ["계피"],
  "크로뮴": ["크롬"],
  "chromium": ["크롬"],
  "여주즙": ["여주"],
  "고여주": ["여주"],
  "bitter melon": ["여주"],
  "뽕잎차": ["뽕잎"],
  "살라시아차": ["살라시아"],
  "마그네슘": ["마그네슘"],
  "magnesium": ["마그네슘"],
  "혈당측정": ["혈당", "측정기", "케톤"],
  "당뇨": ["혈당"],
  "당뇨병": ["혈당"],
  "diabetes": ["혈당"],
  "스텝퍼": ["스텝퍼", "스텝"],
  "stepper": ["스텝퍼"],
  "체중계": ["체중계", "체성분"],
  "인바디": ["체성분"],
  "밥솥": ["밥솥", "저당"],
  "저당밥솥": ["저당", "밥솥"],
  "워킹패드": ["워킹", "워킹패드"],
  "런닝머신": ["워킹패드", "워킹"],
  "트레드밀": ["워킹패드", "워킹"],
  "수면": ["수면", "슬립"],
  "혈압": ["혈압"],
  "케톤": ["케톤"],
  "hba1c": ["HbA1c"],
};

// 검색어를 확장: 원본 + 유사어 매핑
function expandQuery(q: string): string[] {
  const lower = q.toLowerCase();
  const queries = [q];
  // 정확한 매핑
  if (synonymMap[lower]) {
    queries.push(...synonymMap[lower]);
  }
  // 부분 매핑 — 검색어가 매핑 키를 포함하거나 키가 검색어를 포함하는 경우
  for (const [key, values] of Object.entries(synonymMap)) {
    if (key !== lower && (lower.includes(key) || key.includes(lower))) {
      queries.push(...values);
    }
  }
  return [...new Set(queries)];
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q")?.trim();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "12")));

    const sort = searchParams.get("sort") || "recommendation";
    const evidenceLevel = searchParams.get("evidenceLevel");

    // 검색 조건 구성 — q가 없으면 전체 제품 조회 (브라우징 모드)
    const conditions = [];

    if (q) {
      const expandedQueries = expandQuery(q);
      const likeConditions = expandedQueries.map((term) => {
        const pattern = `%${term}%`;
        return sql`(
          ${products.name} LIKE ${pattern} OR
          ${products.brand} LIKE ${pattern} OR
          ${products.keyIngredients} LIKE ${pattern} OR
          ${products.certification} LIKE ${pattern} OR
          ${products.recommendationReason} LIKE ${pattern} OR
          ${categories.name} LIKE ${pattern} OR
          ${categories.description} LIKE ${pattern}
        )`;
      });
      conditions.push(
        likeConditions.length === 1
          ? likeConditions[0]
          : sql.join(likeConditions, sql` OR `)
      );
    }

    // 근거 수준 필터
    if (evidenceLevel && ["high", "medium", "low"].includes(evidenceLevel)) {
      conditions.push(sql`${categories.evidenceLevel} = ${evidenceLevel}`);
    }

    const whereClause = conditions.length > 0
      ? sql.join(conditions, sql` AND `)
      : undefined;

    // 정렬
    const orderClause = sort === "price_asc"
      ? products.price
      : sort === "price_desc"
        ? desc(products.price)
        : sort === "rating"
          ? desc(products.rating)
          : desc(products.recommendationScore);

    // Count
    const countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id));
    if (whereClause) countQuery.where(whereClause);
    const [{ count: total }] = countQuery.all();

    // Results
    const resultsQuery = db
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
    if (whereClause) resultsQuery.where(whereClause);
    const items = resultsQuery
      .orderBy(orderClause)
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
    console.error("GET /api/search error:", error);
    return NextResponse.json(
      { error: "Search failed", details: String(error) },
      { status: 500 }
    );
  }
}
