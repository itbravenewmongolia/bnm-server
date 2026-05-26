import { Router } from "express";
import { propertyTagListRouter } from "./list";
import { propertyTagGetRouter } from "./get";

export const propertyTagRouter = Router();

propertyTagRouter.use(
  Router()
    .use(propertyTagGetRouter)
    .use(propertyTagListRouter)
)