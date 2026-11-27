import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const contentStatus = pgEnum("content_status", ["draft", "published"]);
export const projectScopeEnum = pgEnum("project_scope", ["facade", "floor", "pool", "other"]);
export const inquiryStatusEnum = pgEnum("inquiry_status", ["new", "read", "replied", "archived"]);
export const mediaProviderEnum = pgEnum("media_provider", ["cloudinary", "local"]);

export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  provider: mediaProviderEnum("provider").notNull(),
  publicId: text("public_id").notNull(),
  version: bigint("version", { mode: "number" }),
  format: text("format"),
  width: integer("width"),
  height: integer("height"),
  bytes: integer("bytes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

function catTable(name: string) {
  return pgTable(name, {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    descriptionHtml: text("description_html"),
    descriptionPlain: text("description_plain"),
    imageMediaId: uuid("image_media_id").references(() => media.id, { onDelete: "restrict" }),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
  });
}
export const categories = catTable("categories");
export const articleCategories = catTable("article_categories");
export const portfolioCategories = catTable("portfolio_categories");

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "restrict" }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  shortDescriptionHtml: text("short_description_html"),
  shortDescriptionPlain: text("short_description_plain"),
  descriptionHtml: text("description_html"),
  descriptionPlain: text("description_plain"),
  materialType: text("material_type"),
  color: text("color"),
  size: text("size"),
  thickness: text("thickness"),
  finish: text("finish"),
  usageHtml: text("usage_html"),
  usagePlain: text("usage_plain"),
  status: contentStatus("status").notNull().default("draft"),
  isFeatured: boolean("is_featured").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
}, (t) => [
  index("products_status_idx").on(t.status),
  index("products_category_idx").on(t.categoryId),
  index("products_featured_idx").on(t.isFeatured),
  index("products_deleted_idx").on(t.deletedAt),
  index("products_name_trgm_idx").on(t.name),
  index("products_short_trgm_idx").on(t.shortDescriptionPlain),
]);

export const productImages = pgTable("product_images", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  mediaId: uuid("media_id")
    .notNull()
    .references(() => media.id, { onDelete: "restrict" }),
  altText: text("alt_text"),
  sortOrder: integer("sort_order").notNull().default(0),
  isPrimary: boolean("is_primary").notNull().default(false),
}, (t) => [
  uniqueIndex("product_images_unique").on(t.productId, t.mediaId),
  uniqueIndex("product_images_primary_unique").on(t.productId).where(sql`${t.isPrimary} = true`),
]);

export const articles = pgTable("articles", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => articleCategories.id, { onDelete: "restrict" }),
  coverMediaId: uuid("cover_media_id").references(() => media.id, { onDelete: "restrict" }),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerptPlain: text("excerpt_plain"),
  bodyHtml: text("body_html"),
  bodyPlain: text("body_plain"),
  readingMinutes: integer("reading_minutes").notNull().default(1),
  status: contentStatus("status").notNull().default("draft"),
  isFeatured: boolean("is_featured").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
}, (t) => [
  index("articles_status_idx").on(t.status),
  index("articles_category_idx").on(t.categoryId),
  index("articles_deleted_idx").on(t.deletedAt),
]);

export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => portfolioCategories.id, { onDelete: "restrict" }),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  descriptionHtml: text("description_html"),
  descriptionPlain: text("description_plain"),
  location: text("location"),
  year: integer("year"),
  scope: projectScopeEnum("scope").notNull().default("other"),
  isAuthorized: boolean("is_authorized").notNull().default(true),
  status: contentStatus("status").notNull().default("draft"),
  isFeatured: boolean("is_featured").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
}, (t) => [
  index("projects_status_idx").on(t.status),
  index("projects_category_idx").on(t.categoryId),
  index("projects_deleted_idx").on(t.deletedAt),
]);

export const projectImages = pgTable("project_images", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  mediaId: uuid("media_id")
    .notNull()
    .references(() => media.id, { onDelete: "restrict" }),
  altText: text("alt_text"),
  sortOrder: integer("sort_order").notNull().default(0),
  isPrimary: boolean("is_primary").notNull().default(false),
}, (t) => [
  uniqueIndex("project_images_unique").on(t.projectId, t.mediaId),
  uniqueIndex("project_images_primary_unique").on(t.projectId).where(sql`${t.isPrimary} = true`),
]);

export const inquiries = pgTable("inquiries", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  message: text("message").notNull(),
  productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
  sourcePath: text("source_path").notNull(),
  status: inquiryStatusEnum("status").notNull().default("new"),
  ipHash: text("ip_hash").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index("inquiries_status_idx").on(t.status),
  index("inquiries_created_idx").on(t.createdAt),
]);

export const businessSettings = pgTable("business_settings", {
  id: integer("id").primaryKey().default(1),
  siteName: text("site_name"),
  businessName: text("business_name"),
  whatsappNumber: text("whatsapp_number"),
  whatsappMessage: text("whatsapp_message"),
  address: text("address"),
  mapsUrl: text("maps_url"),
  openingHours: text("opening_hours"),
  description: text("description"),
  logoMediaId: uuid("logo_media_id").references(() => media.id, { onDelete: "restrict" }),
  faviconMediaId: uuid("favicon_media_id").references(() => media.id, { onDelete: "restrict" }),
  socialLinks: jsonb("social_links"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
}, (t) => [
  check("business_settings_singleton", sql`${t.id} = 1`),
]);
