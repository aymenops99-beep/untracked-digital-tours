import { Router, type IRouter, type Request, type Response } from "express";
import { eq, asc } from "drizzle-orm";
import { db, stopsTable } from "@workspace/db";
import {
  ListStopsParams,
  ListStopsResponse,
  CreateStopParams,
  CreateStopBody,
  UpdateStopParams,
  UpdateStopBody,
  UpdateStopResponse,
  DeleteStopParams,
  ReorderStopsBody,
  ReorderStopsResponse,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/tours/:tourId/stops", requireAuth, async (req: Request, res: Response): Promise<void> => {
  const params = ListStopsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const stops = await db
    .select()
    .from(stopsTable)
    .where(eq(stopsTable.tourId, params.data.tourId))
    .orderBy(asc(stopsTable.orderIndex));

  res.json(ListStopsResponse.parse(stops));
});

router.post("/tours/:tourId/stops", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const params = CreateStopParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateStopBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existingStops = await db
    .select({ orderIndex: stopsTable.orderIndex })
    .from(stopsTable)
    .where(eq(stopsTable.tourId, params.data.tourId))
    .orderBy(asc(stopsTable.orderIndex));

  const nextIndex = existingStops.length;

  const [stop] = await db
    .insert(stopsTable)
    .values({
      ...parsed.data,
      tourId: params.data.tourId,
      orderIndex: parsed.data.orderIndex ?? nextIndex,
      imageUrls: parsed.data.imageUrls ?? [],
    })
    .returning();

  res.status(201).json(stop);
});

router.patch("/stops/reorder", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = ReorderStopsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { stopIds } = parsed.data;

  const updates = stopIds.map((stopId, index) =>
    db
      .update(stopsTable)
      .set({ orderIndex: index })
      .where(eq(stopsTable.id, stopId))
      .returning(),
  );

  const results = await Promise.all(updates);
  const updatedStops = results.flatMap((r) => r);

  updatedStops.sort((a, b) => a.orderIndex - b.orderIndex);

  res.json(ReorderStopsResponse.parse(updatedStops));
});

router.patch("/stops/:id", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const params = UpdateStopParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStopBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [stop] = await db
    .update(stopsTable)
    .set(parsed.data)
    .where(eq(stopsTable.id, params.data.id))
    .returning();

  if (!stop) {
    res.status(404).json({ error: "Stop not found" });
    return;
  }

  res.json(UpdateStopResponse.parse(stop));
});

router.delete("/stops/:id", requireAuth, requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const params = DeleteStopParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [stop] = await db
    .delete(stopsTable)
    .where(eq(stopsTable.id, params.data.id))
    .returning();

  if (!stop) {
    res.status(404).json({ error: "Stop not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
