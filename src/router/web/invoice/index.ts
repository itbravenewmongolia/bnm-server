import { Router } from "express";
import { invoiceCheckRouter } from "./check";
import { invoiceGetRouter } from "./get";
import { invoiceListRouter } from "./list";
import { invoiceTdbRouter } from "./tdb";
import { invoicePaymentRouter } from "./payments";

export const invoiceRouter = Router();

invoiceRouter.use(
  Router()
    .use(invoiceListRouter)
    .use(invoiceCheckRouter)
    .use(invoiceTdbRouter)
    .use(invoicePaymentRouter)
    .use(invoiceGetRouter)
);
