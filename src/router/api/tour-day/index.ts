import { Router } from "express";
import { tourDayCreateRouter } from "./create";
import { tourDayDeleteRouter } from "./remove";
import { tourDayGetRouter } from "./get";
import { tourDayListRouter } from "./list";
import { tourDayUpdateRouter } from "./update";

export const tourDayRouter = Router();

tourDayRouter.use(
  Router()
    .use(tourDayCreateRouter)
    .use(tourDayGetRouter)
    .use(tourDayListRouter)
    .use(tourDayDeleteRouter)
    .use(tourDayUpdateRouter)
)