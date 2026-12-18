/**
 * Drizzle tables.
 *
 * `db()` creates every table exported from this module the first time it connects; there
 * are no migrations, so a table here is never altered or dropped once created.
 */
import { pgTable, uuid, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  tokenHash: text("token_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
});

export const shelves = pgTable("shelves", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

export const books = pgTable("books", {
  id: uuid("id").primaryKey(),
  shelfId: uuid("shelf_id")
    .notNull()
    .references(() => shelves.id),
  title: text("title").notNull(),
  author: text("author").notNull(),
  isRead: boolean("is_read").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});
