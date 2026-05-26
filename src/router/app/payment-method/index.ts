import { Router } from "express";
import { paymentMethodListRouter } from "./list";

export const paymentMethodRouter = Router();

paymentMethodRouter.use(
  Router()
    .use(paymentMethodListRouter)
);
