import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import dataRouter from "./data.js";
import chartsRouter from "./charts.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/data", dataRouter);
router.use("/charts", chartsRouter);

export default router;
