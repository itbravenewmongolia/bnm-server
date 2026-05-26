import { Router } from "express";
import { tourGetRouter } from "./get";
import { tourListRouter } from "./list";
import { tourBookRouter } from "./book";
import { tourVehicleListRouter } from "./tour-vehicle";
import { tourGroupListRouter } from "./group-tour";
import { tourV2Router } from "./v2";
export const tourRouter = Router();

tourRouter.use(
  Router()
    .use("/v2", tourV2Router)
    .use(tourGroupListRouter)
    .use(tourVehicleListRouter)
    .use(tourGetRouter)
    .use(tourListRouter)
    .use(tourBookRouter)
)
