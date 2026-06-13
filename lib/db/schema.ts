import {
  pgTable,
  text,
  timestamp,
  boolean,
  jsonb,
  integer,
  index,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ── Enums ──────────────────────────────────────────────────────────────────

export const qrTypeEnum = pgEnum("qr_type", ["static", "dynamic"]);
export const planEnum = pgEnum("plan", ["free", "pro", "team"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "active",
  "canceled",
  "past_due",
  "trialing",
  "unpaid",
]);
export const deviceTypeEnum = pgEnum("device_type", [
  "mobile",
  "tablet",
  "desktop",
  "unknown",
]);
export const memberRoleEnum = pgEnum("member_role", [
  "admin",
  "editor",
  "viewer",
]);

// ── Users ─────────────────────────────────────────────────────────────────
// Synced from Clerk via webhook — Clerk user ID is the primary key

export const users = pgTable("users", {
  id: text("id").primaryKey(), // Clerk user ID (user_xxx)
  email: text("email").notNull(),
  name: text("name"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ── Subscriptions ─────────────────────────────────────────────────────────

export const subscriptions = pgTable("subscriptions", {
  id: text("id").primaryKey(), // Stripe subscription ID
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  stripeCustomerId: text("stripe_customer_id").notNull(),
  plan: planEnum("plan").notNull().default("free"),
  status: subscriptionStatusEnum("status").notNull(),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ── Folders ───────────────────────────────────────────────────────────────

export const folders = pgTable(
  "folders",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    orgId: text("org_id"), // nullable — Team tier only
    name: text("name").notNull(),
    parentId: text("parent_id"), // self-referential for nesting
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("folders_user_idx").on(t.userId)]
);

// ── Brand Presets ─────────────────────────────────────────────────────────

export const brandPresets = pgTable(
  "brand_presets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    orgId: text("org_id"), // set for Team tier shared presets
    name: text("name").notNull(),
    // Stores the full QR design config: colors, shapes, logo URL, etc.
    config: jsonb("config").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("brand_presets_user_idx").on(t.userId)]
);

// ── QR Codes ──────────────────────────────────────────────────────────────

export const qrCodes = pgTable(
  "qr_codes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    orgId: text("org_id"),
    folderId: text("folder_id").references(() => folders.id, {
      onDelete: "set null",
    }),

    name: text("name").notNull(),
    type: qrTypeEnum("type").notNull().default("static"),

    // The content encoded in the QR (URL, WiFi config, vCard JSON, etc.)
    content: text("content").notNull(),

    // Dynamic code routing
    shortCode: text("short_code").unique(), // e.g. "abc123" → /r/abc123
    destinationUrl: text("destination_url"), // current redirect target
    frozenUrl: text("frozen_url"),           // last URL when frozen on downgrade
    isFrozen: boolean("is_frozen").notNull().default(false),

    // Design stored as JSON config consumed by qr-code-styling
    designConfig: jsonb("design_config").notNull().default({}),

    // Metadata
    totalScans: integer("total_scans").notNull().default(0),
    isArchived: boolean("is_archived").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("qr_codes_user_idx").on(t.userId),
    index("qr_codes_short_code_idx").on(t.shortCode),
    index("qr_codes_org_idx").on(t.orgId),
  ]
);

// ── Scans ─────────────────────────────────────────────────────────────────

export const scans = pgTable(
  "scans",
  {
    id: text("id").primaryKey(),
    qrCodeId: text("qr_code_id")
      .notNull()
      .references(() => qrCodes.id, { onDelete: "cascade" }),
    scannedAt: timestamp("scanned_at").defaultNow().notNull(),

    // Geo (derived from IP via edge function)
    country: text("country"),
    countryCode: text("country_code"),
    city: text("city"),
    region: text("region"),

    // Device info (derived from User-Agent)
    deviceType: deviceTypeEnum("device_type").notNull().default("unknown"),
    os: text("os"),
    browser: text("browser"),

    // Privacy — store hashed IP only, not raw
    ipHash: text("ip_hash"),

    referer: text("referer"),
  },
  (t) => [
    index("scans_qr_code_idx").on(t.qrCodeId),
    index("scans_scanned_at_idx").on(t.scannedAt),
  ]
);

// ── Relations ─────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many, one }) => ({
  subscription: one(subscriptions, {
    fields: [users.id],
    references: [subscriptions.userId],
  }),
  qrCodes: many(qrCodes),
  folders: many(folders),
  brandPresets: many(brandPresets),
}));

export const qrCodesRelations = relations(qrCodes, ({ one, many }) => ({
  user: one(users, { fields: [qrCodes.userId], references: [users.id] }),
  folder: one(folders, {
    fields: [qrCodes.folderId],
    references: [folders.id],
  }),
  scans: many(scans),
}));

export const scansRelations = relations(scans, ({ one }) => ({
  qrCode: one(qrCodes, {
    fields: [scans.qrCodeId],
    references: [qrCodes.id],
  }),
}));

export const foldersRelations = relations(folders, ({ one, many }) => ({
  user: one(users, { fields: [folders.userId], references: [users.id] }),
  qrCodes: many(qrCodes),
}));

export const brandPresetsRelations = relations(brandPresets, ({ one }) => ({
  user: one(users, { fields: [brandPresets.userId], references: [users.id] }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, { fields: [subscriptions.userId], references: [users.id] }),
}));
