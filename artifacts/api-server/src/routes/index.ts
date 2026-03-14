import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tasksRouter from "./tasks";
import goalsRouter from "./goals";
import scheduleRouter from "./schedule";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/tasks", tasksRouter);
router.use("/goals", goalsRouter);
router.use("/schedule", scheduleRouter);

export default router;
