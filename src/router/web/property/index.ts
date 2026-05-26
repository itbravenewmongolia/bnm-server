import { Router } from "express";
import { propertyGetRouter } from "./get";
import { propertyListRouter } from "./list";

export const propertyRouter = Router();

propertyRouter.use(
  Router()
    .use(propertyGetRouter)
    .use(propertyListRouter)
)