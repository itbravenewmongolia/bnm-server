import { Router } from "express";
import { foodGetRouter } from "./get";
import { foodListRouter } from "./list";

export const foodRouter = Router();

foodRouter.use(
  Router()
    .use(foodGetRouter)
    .use(foodListRouter)
)