import { Router } from "express";
import { propertyTagCreateRouter } from "./create";
import { propertyTagDeleteRouter } from "./delete";
import { propertyTagListRouter } from "./list";
import { propertyTagGetRouter } from "./get";
import { propertyTagUpdateRouter } from "./update";

export const propertyTagRouter = Router();

propertyTagRouter.use(
  Router()
    .use(propertyTagCreateRouter)
    .use(propertyTagDeleteRouter)
    .use(propertyTagGetRouter)
    .use(propertyTagListRouter)
    .use(propertyTagUpdateRouter)
)