import { Router } from "express";
import { tourActivitiesCreateRouter } from "./create";
import { tourActivitiesDeleteRouter } from "./remove";
import { tourActivitiesGetRouter } from "./get";
import { tourActivitiesListRouter } from "./list";
import { tourActivitiesUpdateRouter } from "./update";

export const tourActivitiesRouter = Router();

tourActivitiesRouter.use(
  Router()
    .use(tourActivitiesCreateRouter)
    .use(tourActivitiesGetRouter)
    .use(tourActivitiesListRouter)
    .use(tourActivitiesDeleteRouter)
    .use(tourActivitiesUpdateRouter)
)