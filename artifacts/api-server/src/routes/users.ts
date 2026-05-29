import { Router, type IRouter, type Request, type Response } from "express";
import { db, usersTable, tourAssignmentsTable } from "@workspace/db";
import {
  ListUsersResponse,
  ListAssignmentsParams,
  ListAssignmentsResponse,
  AssignTourParams,
  AssignTourBody,
  UnassignTourParams,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/users", requireAuth, requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  const users = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      name: usersTable.name,
      role: usersTable.role,
    })
    .from(usersTable)
    .orderBy(usersTable.createdAt);

  res.json(ListUsersResponse.parse(users));
});

router.get("/tours/:id/assignments", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const params = ListAssignmentsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const assignments = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      name: usersTable.name,
      role: usersTable.role,
    })
    .from(tourAssignmentsTable)
    .innerJoin(usersTable, eq(tourAssignmentsTable.userId, usersTable.id))
    .where(eq(tourAssignmentsTable.tourId, params.data.id));

  res.json(ListAssignmentsResponse.parse(assignments));
});

router.post("/tours/:id/assignments", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const params = AssignTourParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AssignTourBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const [assignment] = await db
      .insert(tourAssignmentsTable)
      .values({ tourId: params.data.id, userId: parsed.data.userId })
      .returning();

    res.status(201).json(assignment);
  } catch {
    res.status(409).json({ error: "User already assigned to this tour" });
  }
});

router.delete("/tours/:id/assignments/:userId", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const params = UnassignTourParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [assignment] = await db
    .delete(tourAssignmentsTable)
    .where(
      and(
        eq(tourAssignmentsTable.tourId, params.data.id),
        eq(tourAssignmentsTable.userId, params.data.userId),
      ),
    )
    .returning();

  if (!assignment) {
    res.status(404).json({ error: "Assignment not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
