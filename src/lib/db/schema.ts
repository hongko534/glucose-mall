import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type", { enum: ["supplement", "device"] }).notNull(),
  description: text("description").notNull(),
  evidenceLevel: text("evidence_level", { enum: ["high", "medium", "low"] }).notNull(),
});

export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  price: integer("price").notNull(),
  currency: text("currency").notNull().default("KRW"),
  rating: real("rating").notNull(),
  reviewCount: integer("review_count").notNull(),
  keyIngredients: text("key_ingredients").notNull(),
  certification: text("certification").notNull(),
  purchaseUrls: text("purchase_urls").notNull(), // JSON array stored as text
  recommendationScore: integer("recommendation_score").notNull(),
  recommendationReason: text("recommendation_reason").notNull(),
  cautions: text("cautions").notNull(),
  categoryId: text("category_id").notNull().references(() => categories.id),
});

export const cartItems = sqliteTable("cart_items", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull().default(1),
  addedAt: text("added_at").notNull(),
});

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  items: text("items").notNull(), // JSON array stored as text
  totalAmount: integer("total_amount").notNull(),
  status: text("status", {
    enum: ["pending", "confirmed", "shipping", "delivered", "cancelled"],
  }).notNull().default("pending"),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  shippingAddress: text("shipping_address").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
