import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import dashboardRouter from "./dashboard";
import leadsRouter from "./leads";
import clientsRouter from "./clients";
import employeesRouter from "./employees";
import tasksRouter from "./tasks";
import notificationsRouter from "./notifications";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(dashboardRouter);
router.use(leadsRouter);
router.use(clientsRouter);
router.use(employeesRouter);
router.use(tasksRouter);
router.use(notificationsRouter);
router.use(analyticsRouter);

export default router;
