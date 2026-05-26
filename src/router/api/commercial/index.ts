import { Router } from "express";
import { commercialCreateRouter } from "./create";
import { commercialDeleteRouter } from "./delete";
import { commercialGetRouter } from "./get";
import { commercialListRouter } from "./list";
import { commercialUpdateRouter } from "./update";
import { commercialCreateInitRouter } from "./init";
export const commercialRouter = Router();

commercialRouter.use(
  Router()
    .use(commercialCreateRouter)
    .use(commercialDeleteRouter)
    .use(commercialGetRouter)
    .use(commercialListRouter)
    .use(commercialUpdateRouter)
    .use(commercialCreateInitRouter)
)