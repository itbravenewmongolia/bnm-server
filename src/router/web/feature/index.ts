import { Router } from "express";
import { featureGetRouter } from "./get";
import { featureListRouter } from "./list";

export const featureRouter = Router();

featureRouter.use(
  Router()
    .use(featureGetRouter)
    .use(featureListRouter)
)