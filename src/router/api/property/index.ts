import { Router } from "express";
import { propertyCreateRouter } from "./create";
import { propertyDeleteRouter } from "./delete";
import { propertyGetRouter } from "./get";
import { propertyListRouter } from "./list";
import { propertySetActiveRouter } from "./set-active";
import { propertyUpdateRouter } from "./update";

export const propertyRouter = Router();

propertyRouter.use(
  Router()
    .use(propertyCreateRouter)
    .use(propertyDeleteRouter)
    .use(propertyGetRouter)
    .use(propertyListRouter)
    .use(propertySetActiveRouter)
    .use(propertyUpdateRouter)
)