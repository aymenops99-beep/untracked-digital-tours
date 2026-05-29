import { Router, type IRouter, type Request, type Response } from "express";
import { eq, inArray } from "drizzle-orm";
import { db, toursTable, stopsTable, tourAssignmentsTable } from "@workspace/db";
import {
  ListToursResponse,
  CreateTourBody,
  GetTourResponse,
  UpdateTourParams,
  UpdateTourBody,
  UpdateTourResponse,
  DeleteTourParams,
  TogglePublishParams,
  TogglePublishBody,
  TogglePublishResponse,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/tours", requireAuth, async (req: Request, res: Response): Promise<void> => {
  let tours;
  if (req.user!.role === "admin") {
    tours = await db.select().from(toursTable).orderBy(toursTable.createdAt);
  } else {
    const assignments = await db
      .select({ tourId: tourAssignmentsTable.tourId })
      .from(tourAssignmentsTable)
      .where(eq(tourAssignmentsTable.userId, req.user!.id));
    const tourIds = assignments.map((a) => a.tourId);
    if (tourIds.length === 0) {
      res.json([]);
      return;
    }
    tours = await db
      .select()
      .from(toursTable)
      .where(inArray(toursTable.id, tourIds))
      .orderBy(toursTable.createdAt);
    tours = tours.filter((t) => t.published);
  }
  res.json(ListToursResponse.parse(tours));
});

router.post("/tours", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = CreateTourBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tour] = await db
    .insert(toursTable)
    .values({
      ...parsed.data,
      createdBy: req.user!.id,
    })
    .returning();

  res.status(201).json(tour);
});

router.get("/tours/:id", requireAuth, async (req: Request, res: Response): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid tour ID" });
    return;
  }

  const [tour] = await db.select().from(toursTable).where(eq(toursTable.id, id));
  if (!tour) {
    res.status(404).json({ error: "Tour not found" });
    return;
  }

  if (req.user!.role !== "admin") {
    if (!tour.published) {
      res.status(404).json({ error: "Tour not found" });
      return;
    }
    const [assignment] = await db
      .select()
      .from(tourAssignmentsTable)
      .where(
        eq(tourAssignmentsTable.tourId, id),
      );
    const hasAccess = assignment && assignment.userId === req.user!.id;
    if (!hasAccess) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
  }

  const stops = await db
    .select()
    .from(stopsTable)
    .where(eq(stopsTable.tourId, id))
    .orderBy(stopsTable.orderIndex);

  res.json(GetTourResponse.parse({ ...tour, stops }));
});

router.patch("/tours/:id", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const params = UpdateTourParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTourBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tour] = await db
    .update(toursTable)
    .set(parsed.data)
    .where(eq(toursTable.id, params.data.id))
    .returning();

  if (!tour) {
    res.status(404).json({ error: "Tour not found" });
    return;
  }

  res.json(UpdateTourResponse.parse(tour));
});

router.delete("/tours/:id", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const params = DeleteTourParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [tour] = await db
    .delete(toursTable)
    .where(eq(toursTable.id, params.data.id))
    .returning();

  if (!tour) {
    res.status(404).json({ error: "Tour not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/tours/:id/publish", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const params = TogglePublishParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = TogglePublishBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tour] = await db
    .update(toursTable)
    .set({ published: parsed.data.published })
    .where(eq(toursTable.id, params.data.id))
    .returning();

  if (!tour) {
    res.status(404).json({ error: "Tour not found" });
    return;
  }

  res.json(TogglePublishResponse.parse(tour));
});

export default router;
