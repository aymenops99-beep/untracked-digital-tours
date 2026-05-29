import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import toursRouter from "./tours";
import stopsRouter from "./stops";
import usersRouter from "./users";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(toursRouter);
router.use(stopsRouter);
router.use(usersRouter);
router.use(storageRouter);

export default router;
