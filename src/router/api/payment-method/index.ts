import { Router } from "express";
import { paymentMethodCreateRouter } from "./create";
import { paymentMethodDeleteRouter } from "./delete";
import { paymentMethodGetRouter } from "./get";
import { paymentMethodListRouter } from "./list";
import { paymentMethodUpdateRouter } from "./update";

export const paymentMethodRouter = Router();

paymentMethodRouter.use(
  Router()
    .use(paymentMethodCreateRouter)
    .use(paymentMethodDeleteRouter)
    .use(paymentMethodGetRouter)
    .use(paymentMethodListRouter)
    .use(paymentMethodUpdateRouter)
);
