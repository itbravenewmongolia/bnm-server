import { Router } from "express";
import { foodChangedRouter } from "./changed";
import { foodDeleteRouter } from "./delete";

export const foodRouter = Router();

foodRouter.use(
  Router()
    .use(foodChangedRouter)
    .use(foodDeleteRouter)
)
