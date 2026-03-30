// ============================================================
// Glucose Mall — Shared Type Definitions
// ============================================================

// --- Enums / Literals ---

export type CategoryType = "supplement" | "device";

export type EvidenceLevel = "high" | "medium" | "low";

export type OrderStatus = "pending" | "confirmed" | "shipping" | "delivered" | "cancelled";

export type Currency = "KRW";

// --- Category ---

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: CategoryType;
  description: string;
  evidenceLevel: EvidenceLevel;
  productCount: number;
}

// --- Product ---

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  currency: Currency;
  rating: number;
  reviewCount: number;
  keyIngredients: string;
  certification: string;
  purchaseUrls: string[];
  recommendationScore: number;
  recommendationReason: string;
  cautions: string;
  categoryId: string;
  categoryName: string;
  categoryType: CategoryType;
  evidenceLevel: EvidenceLevel;
}

/** Lightweight product for list views */
export interface ProductSummary {
  id: string;
  name: string;
  brand: string;
  price: number;
  currency: Currency;
  rating: number;
  reviewCount: number;
  recommendationScore: number;
  categoryId: string;
  categoryName: string;
  categoryType: CategoryType;
  evidenceLevel: EvidenceLevel;
  certification: string;
}

// --- Cart ---

export interface CartItem {
  id: string;
  productId: string;
  product: ProductSummary;
  quantity: number;
  addedAt: string; // ISO date
}

// --- Order ---

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
}

// --- API Response Wrappers ---

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiError {
  error: string;
  details?: string;
}

// --- API Request Types ---

export interface ProductListParams {
  page?: number;
  pageSize?: number;
  categoryId?: string;
  type?: CategoryType;
  evidenceLevel?: EvidenceLevel;
  minPrice?: number;
  maxPrice?: number;
  sort?: "price_asc" | "price_desc" | "rating" | "recommendation" | "review_count";
  q?: string;
}

export interface CartAddRequest {
  productId: string;
  quantity: number;
}

export interface CartUpdateRequest {
  quantity: number;
}

export interface OrderCreateRequest {
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
}
