import { pgTable, text, serial, timestamp, boolean, integer, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const toursTable = pgTable("tours", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  city: text("city"),
  cityLat: doublePrecision("city_lat"),
  cityLng: doublePrecision("city_lng"),
  coverImageUrl: text("cover_image_url"),
  gpxFileUrl: text("gpx_file_url"),
  published: boolean("published").notNull().default(false),
  createdBy: integer("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertTourSchema = createInsertSchema(toursTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertTour = z.infer<typeof insertTourSchema>;
export type Tour = typeof toursTable.$inferSelect;
