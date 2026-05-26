import { Router } from "express";
import { tourGetRouter } from "./get";
import { tourListRouter } from "./list";

export const dayLightTourRouter = Router();

dayLightTourRouter.use(
  Router()
    .use(tourGetRouter)
    .use(tourListRouter)
)