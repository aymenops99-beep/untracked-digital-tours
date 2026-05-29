import { pgTable, serial, timestamp, integer, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tourAssignmentsTable = pgTable("tour_assignments", {
  id: serial("id").primaryKey(),
  tourId: integer("tour_id").notNull(),
  userId: integer("user_id").notNull(),
  assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  unique("tour_user_unique").on(t.tourId, t.userId),
]);

export const insertTourAssignmentSchema = createInsertSchema(tourAssignmentsTable).omit({
  id: true,
  assignedAt: true,
});
export type InsertTourAssignment = z.infer<typeof insertTourAssignmentSchema>;
export type TourAssignment = typeof tourAssignmentsTable.$inferSelect;
