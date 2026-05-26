import { Router } from "express";
import { propertyListRouter } from "./list";
import { propertyGetRouter } from "./get";
import { propertyMapClusterRouter } from "./map-cluster";

export const propertyRouter = Router();

propertyRouter.use(
  Router()
    .use(propertyGetRouter)
    .use(propertyListRouter)
    .use(propertyMapClusterRouter)
)