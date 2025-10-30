import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const productsTable = sqliteTable("products_table", {
  id: int().primaryKey({ autoIncrement: true }),
  productname: text().notNull(),
  quantity: int().notNull(),
  price: int().notNull(),
  productimage: text(),
});

export type Product = typeof productsTable.$inferSelect;