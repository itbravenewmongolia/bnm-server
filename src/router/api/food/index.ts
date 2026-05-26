import { Router } from "express";
import { foodCreateRouter } from "./create";
import { foodDeleteRouter } from "./delete";
import { foodGetRouter } from "./get";
import { foodListRouter } from "./list";
import { foodUpdateRouter } from "./update";

export const foodRouter = Router();

foodRouter.use(
  Router()
    .use(foodCreateRouter)
    .use(foodDeleteRouter)
    .use(foodGetRouter)
    .use(foodListRouter)
    .use(foodUpdateRouter)
)