import { Router } from "express";
import { tourCreateRouter } from "./create";
import { tourDeleteRouter } from "./remove";
import { tourGetRouter } from "./get";
import { tourListRouter } from "./list";
import { tourUpdateRouter } from "./update";

export const dayLightTourRouter = Router();

dayLightTourRouter.use(
  Router()
    .use(tourCreateRouter)
    .use(tourGetRouter)
    .use(tourListRouter)
    .use(tourDeleteRouter)
    .use(tourUpdateRouter)
)