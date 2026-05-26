import { Router } from "express";
import { merchantUpdateRouter } from "./update";
import { merchantGetRouter } from "./get";
import { merchantListRouter } from "./list";
import { merchantCreateRouter } from "./create";
import { merchantDeleteRouter } from "./delete";

export const merchantRouter = Router();

merchantRouter.use(
  Router()
    .use(merchantCreateRouter)
    .use(merchantDeleteRouter)
    .use(merchantGetRouter)
    .use(merchantListRouter)
    .use(merchantUpdateRouter)
)