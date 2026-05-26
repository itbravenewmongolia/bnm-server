import { Router } from "express";
import { productChangedRouter } from "./changed";
import { productDeleteRouter } from "./delete";

export const productErpRouter = Router();

productErpRouter.use(
  Router()
    .use(productChangedRouter)
    .use(productDeleteRouter)
);
