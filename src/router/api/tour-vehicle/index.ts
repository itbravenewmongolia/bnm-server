import { Router } from "express";
import { tourVehicleCreateRouter } from "./create";
import { tourVehicleGetRouter } from "./get";
import { tourVehicleListRouter } from "./list";
import { tourVehicleDeleteRouter } from "./remove";
import { tourVehicleUpdateRouter } from "./update";

export const tourVehicleRouter = Router();

tourVehicleRouter.use(
  Router()
    .use(tourVehicleCreateRouter)
    .use(tourVehicleGetRouter)
    .use(tourVehicleDeleteRouter)
    .use(tourVehicleUpdateRouter)
    .use(tourVehicleListRouter)
)