import Link from "next/link";
import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EvidenceBadge } from "./EvidenceBadge";
import type { ProductSummary } from "@/types";
import productImages from "@/../public/images/product-images.json";
import categoryImages from "@/../public/images/category-images.json";

function formatPrice(price: number): string {
  return new Intl.NumberFormat("ko-KR").format(price) + "원";
}

export function ProductCard({ product }: { product: ProductSummary }) {
  const imageUrl =
    (productImages as Record<string, string>)[product.id] ||
    (categoryImages as Record<string, string>)[product.categoryId];
  const fallback = product.categoryType === "supplement" ? "💊" : "🔧";

  return (
    <Link href={`/product/${product.id}`}>
      <Card className="h-full transition-shadow hover:shadow-md">
        {/* Category image */}
        <div className="relative h-36 overflow-hidden bg-slate-100">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.categoryName}
              className="h-full w-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                target.parentElement!.classList.add("flex", "items-center", "justify-center", "text-3xl", "text-slate-300");
                target.parentElement!.textContent = fallback;
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-3xl text-slate-300">
              {fallback}
            </div>
          )}
        </div>
        <CardContent className="flex flex-col gap-2 p-4">
          {/* Evidence badge + category */}
          <div className="flex items-center gap-2">
            <EvidenceBadge level={product.evidenceLevel} />
            <span className="truncate text-xs text-muted-foreground">
              {product.categoryName}
            </span>
          </div>

          {/* Name */}
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
            {product.name}
          </h3>

          {/* Brand */}
          <p className="text-xs text-muted-foreground">{product.brand}</p>

          {/* Price */}
          <p className="text-base font-bold text-slate-900">
            {formatPrice(product.price)}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-medium">{product.rating}</span>
            <span>({new Intl.NumberFormat("ko-KR").format(product.reviewCount)})</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
