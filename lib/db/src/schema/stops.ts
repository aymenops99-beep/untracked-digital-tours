import { pgTable, text, serial, timestamp, integer, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const stopsTable = pgTable("stops", {
  id: serial("id").primaryKey(),
  tourId: integer("tour_id").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  audioFileUrl: text("audio_file_url"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  imageUrls: text("image_urls").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStopSchema = createInsertSchema(stopsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertStop = z.infer<typeof insertStopSchema>;
export type Stop = typeof stopsTable.$inferSelect;
