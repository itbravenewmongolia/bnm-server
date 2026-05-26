import { Router } from "express";
import { merchantCreateRouter } from "./changed";
import { merchantDeleteRouter } from "./delete";

export const merchantRouter = Router();

merchantRouter.use(
  Router()
    .use(merchantCreateRouter)
    .use(merchantDeleteRouter)
)