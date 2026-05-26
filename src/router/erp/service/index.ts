import { Router } from "express";
import { serviceChangedRouter } from "./changed";
import { serviceDeleteRouter } from "./delete";

export const serviceErpRouter = Router();

serviceErpRouter.use(
  Router()
    .use(serviceChangedRouter)
    .use(serviceDeleteRouter)
);
