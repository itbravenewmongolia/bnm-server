import { Router } from "express";
import { commercialGetRouter } from "./get";
import { commercialListRouter } from "./list";
export const commercialRouter = Router();

commercialRouter.use(
  Router()
    .use(commercialGetRouter)
    .use(commercialListRouter)
)