import { Router } from "express";
import { merchantGetRouter } from "./get";
import { merchantListRouter } from "./list";

export const merchantRouter = Router();

merchantRouter.use(
  Router()
    .use(merchantGetRouter)
    .use(merchantListRouter)
)