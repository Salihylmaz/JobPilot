import { pgTable, serial, varchar, timestamp, pgEnum, index, integer, text } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const applicationStatus = pgEnum("application_status", [
    "draft", "applied", "interview", "rejected", "offer",
]);

export const applications = pgTable(
    "applications",
    {
        id: serial("id").primaryKey(),
        userId: integer("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        company: varchar("company", { length: 255 }).notNull(),
        role: varchar("role", { length: 255 }).notNull(),
        status: applicationStatus("status").notNull().default("draft"),
        appliedAt: timestamp("applied_at", { withTimezone: true }),
        notes: text("notes"),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("applications_user_id_idx").on(table.userId)],
);