import { Router } from "express";
import { paymentQpayRouter } from "./qpay";
import { paymentTdbRouter } from "./tdb";
export const paymentRouter = Router();

paymentRouter.use(
  Router()
    .use(paymentQpayRouter)
    .use(paymentTdbRouter)
)