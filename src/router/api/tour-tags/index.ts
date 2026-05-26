import { Router } from "express";
import { tourTagsCreateRouter } from "./create";
import { tourTagsDeleteRouter } from "./remove";
import { tourTagsGetRouter } from "./get";
import { tourTagsListRouter } from "./list";
import { tourTagsUpdateRouter } from "./update";

export const tourTagsRouter = Router();

tourTagsRouter.use(
  Router()
    .use(tourTagsCreateRouter)
    .use(tourTagsGetRouter)
    .use(tourTagsListRouter)
    .use(tourTagsDeleteRouter)
    .use(tourTagsUpdateRouter)
)