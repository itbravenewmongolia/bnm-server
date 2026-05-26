import { Router } from "express";
import { notificationGetRouter } from "./get";
import { notificationListRouter } from "./list";

export const notificationRouter = Router();

notificationRouter.use(
  Router()
    .use(notificationGetRouter)
    .use(notificationListRouter)
)