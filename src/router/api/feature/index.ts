import { Router } from "express";
import { featureCreateRouter } from "./create";
import { featureDeleteRouter } from "./delete";
import { featureGetRouter } from "./get";
import { featureListRouter } from "./list";
import { featureUpdateRouter } from "./update";

export const featureRouter = Router();

featureRouter.use(
  Router()
    .use(featureCreateRouter)
    .use(featureDeleteRouter)
    .use(featureGetRouter)
    .use(featureListRouter)
    .use(featureUpdateRouter)
)