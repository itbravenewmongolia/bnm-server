import { Router } from "express";
import { tourPackageGetRouter } from "./get";
import { tourPackageListRouter } from "./list";
import { tourPackageDeleteRouter } from "./remove";
import { tourPackageUpdateRouter } from "./update";
import { tourPackageCreateRouter } from "./create";

export const tourPackageRouter = Router();

tourPackageRouter.use(
  Router()
    .use(tourPackageGetRouter)
    .use(tourPackageCreateRouter)
    .use(tourPackageDeleteRouter)
    .use(tourPackageUpdateRouter)
    .use(tourPackageListRouter)
)