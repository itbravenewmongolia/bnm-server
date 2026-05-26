import { Router } from "express";
import { infoCategoryCreateRouter } from "./create";
import { infoCategoryDeleteRouter } from "./remove";
import { infoCategoryGetRouter } from "./get";
import { infoCategoryListRouter } from "./list";
import { infoCategoryUpdateRouter } from "./update";
import { infoCategoryChangeSortRouter } from "./change-sort";
import { infoCategorySelectRouter } from "./select";

export const infoCategoryRouter = Router();

infoCategoryRouter.use(
  Router()
    .use(infoCategoryCreateRouter)
    .use(infoCategorySelectRouter)
    .use(infoCategoryGetRouter)
    .use(infoCategoryChangeSortRouter)
    .use(infoCategoryListRouter)
    .use(infoCategoryDeleteRouter)
    .use(infoCategoryUpdateRouter)
)