import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import singaporeRouter from "./singapore.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/singapore", singaporeRouter);

export default router;
