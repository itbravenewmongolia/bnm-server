import { Router } from "express";
import { infoGetRouter } from "./get";
import { infoListRouter } from "./list";

export const infoRouter = Router();

infoRouter.use(
  Router()
    .use(infoGetRouter)
    .use(infoListRouter)
)