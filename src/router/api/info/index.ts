import { Router } from "express";
import { infoCreateRouter } from "./create";
import { infoDeleteRouter } from "./delete";
import { infoGetRouter } from "./get";
import { infoListRouter } from "./list";
import { infoUpdateRouter } from "./update";

export const infoRouter = Router();

infoRouter.use(
  Router()
    .use(infoCreateRouter)
    .use(infoDeleteRouter)
    .use(infoGetRouter)
    .use(infoListRouter)
    .use(infoUpdateRouter)
)