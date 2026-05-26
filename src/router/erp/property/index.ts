import { Router } from "express";
import { propertyChangedRouter } from "./changed";
import { propertyDeleteRouter } from "./delete";
import { propertyBlockDatesRouter } from "./block-dates";

export const propertyRouter = Router();

propertyRouter.use(
  Router()
    .use(propertyChangedRouter)
    .use(propertyDeleteRouter)
    .use(propertyBlockDatesRouter)
)
