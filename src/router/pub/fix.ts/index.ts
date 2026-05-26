import { Router } from "express";
import { beautifulPlaceTourFixRouter } from "./beautiful-place-tour";
import { daysFixRouter } from "./days-fix";
import { sortRouter } from "./sort";

export const fixRouter = Router();

fixRouter.use(
  Router()
    .use(sortRouter)
    .use(daysFixRouter)
    .use(beautifulPlaceTourFixRouter)
)