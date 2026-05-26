import { Router } from "express";
import { infoCategoryGetRouter } from "./get";
import { infoCategoryListRouter } from "./list";
import { infoCategorySelectRouter } from "./select";

export const infoCategoryRouter = Router();

infoCategoryRouter.use(
  Router()
    .use(infoCategoryGetRouter)
    .use(infoCategoryListRouter)
    .use(infoCategorySelectRouter)
)