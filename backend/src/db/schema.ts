import { pgTable, serial, varchar, timestamp, pgEnum, index, integer, text, real, unique, boolean, numeric } from "drizzle-orm/pg-core";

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

export const emailCategory = pgEnum("email_category", [
    "rejection", "interview_invite", "info_request", "offer", "irrelevant",
]);

export const emails = pgTable(
    "emails",
    {
        id: serial("id").primaryKey(),
        userId: integer("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        applicationId: integer("application_id")
            .references(() => applications.id, { onDelete: "set null" }),
        messageId: varchar("message_id", { length: 255 }).notNull(),
        subject: varchar("subject", { length: 500 }).notNull(),
        category: emailCategory("category"),
        confidence: real("confidence"),
        receivedAt: timestamp("received_at", { withTimezone: true }).notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        unique("emails_user_message_unique").on(table.userId, table.messageId),
        index("emails_application_id_idx").on(table.applicationId),
    ],
);

export const draftType = pgEnum("draft_type", ["reply", "cover_letter"]);
export const draftStatus = pgEnum("draft_status", ["pending", "approved", "rejected"]);

export const drafts = pgTable(
    "drafts",
    {
        id: serial("id").primaryKey(),
        userId: integer("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        emailId: integer("email_id")
            .references(() => emails.id, { onDelete: "set null" }),
        applicationId: integer("application_id")
            .references(() => applications.id, { onDelete: "set null" }),
        type: draftType("type").notNull(),
        content: text("content").notNull(),
        status: draftStatus("status").notNull().default("pending"),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [index("drafts_user_status_idx").on(table.userId, table.status)],
);

export const llmCalls = pgTable(
    "llm_calls",
    {
        id: serial("id").primaryKey(),
        userId: integer("user_id")
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        task: varchar("task", { length: 100 }).notNull(),
        model: varchar("model", { length: 100 }).notNull(),
        inputTokens: integer("input_tokens").notNull(),
        outputTokens: integer("output_tokens").notNull(),
        costUsd: numeric("cost_usd", { precision: 10, scale: 6 }).notNull(),
        latencyMs: integer("latency_ms").notNull(),
        success: boolean("success").notNull().default(true),
        createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => [
        index("llm_calls_user_id_idx").on(table.userId),
        index("llm_calls_created_at_idx").on(table.createdAt),
    ],
);