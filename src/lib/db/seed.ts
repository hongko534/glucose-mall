import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { categories, products } from "./schema";
import * as fs from "fs";
import * as path from "path";

interface CatalogProduct {
  id: string;
  name: string;
  brand: string;
  price: number;
  currency: string;
  rating: number;
  review_count: number;
  key_ingredients: string;
  certification: string;
  purchase_urls: string[];
  recommendation_score: number;
  recommendation_reason: string;
  cautions: string;
}

interface CatalogCategory {
  id: string;
  name: string;
  type: string;
  description: string;
  evidence_level: string;
  products: CatalogProduct[];
}

interface Catalog {
  categories: CatalogCategory[];
}

const dbPath = path.join(process.cwd(), "glucose-mall.db");
const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");
const db = drizzle(sqlite);

// Read catalog
const catalogPath = path.join(process.cwd(), "_workspace", "02_final_product_catalog.json");
const catalog: Catalog = JSON.parse(fs.readFileSync(catalogPath, "utf-8"));

console.log("Seeding database...");

// Create tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    evidence_level TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    price INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'KRW',
    rating REAL NOT NULL,
    review_count INTEGER NOT NULL,
    key_ingredients TEXT NOT NULL,
    certification TEXT NOT NULL,
    purchase_urls TEXT NOT NULL,
    recommendation_score INTEGER NOT NULL,
    recommendation_reason TEXT NOT NULL,
    cautions TEXT NOT NULL,
    category_id TEXT NOT NULL REFERENCES categories(id)
  );
  CREATE TABLE IF NOT EXISTS cart_items (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL DEFAULT 1,
    added_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    items TEXT NOT NULL,
    total_amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

// Clear existing data
sqlite.exec("DELETE FROM products");
sqlite.exec("DELETE FROM categories");

let totalProducts = 0;

for (const cat of catalog.categories) {
  const slug = cat.id; // category id is already a good slug

  db.insert(categories).values({
    id: cat.id,
    name: cat.name,
    slug: slug,
    type: cat.type as "supplement" | "device",
    description: cat.description,
    evidenceLevel: cat.evidence_level as "high" | "medium" | "low",
  }).run();

  console.log(`  Category: ${cat.name} (${cat.products.length} products)`);

  for (const prod of cat.products) {
    db.insert(products).values({
      id: prod.id,
      name: prod.name,
      brand: prod.brand,
      price: prod.price,
      currency: prod.currency,
      rating: prod.rating,
      reviewCount: prod.review_count,
      keyIngredients: prod.key_ingredients,
      certification: prod.certification,
      purchaseUrls: JSON.stringify(prod.purchase_urls),
      recommendationScore: prod.recommendation_score,
      recommendationReason: prod.recommendation_reason,
      cautions: prod.cautions,
      categoryId: cat.id,
    }).run();

    totalProducts++;
  }
}

console.log(`\nSeeded ${catalog.categories.length} categories and ${totalProducts} products.`);
sqlite.close();
