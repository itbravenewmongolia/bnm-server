import { Router } from "express";
import { invoiceCheckRouter } from "./check";
import { invoiceGetRouter } from "./get";
import { invoiceListRouter } from "./list";

export const invoiceRouter = Router();

invoiceRouter.use(
  Router()
    .use(invoiceListRouter)
    .use(invoiceCheckRouter)
    .use(invoiceGetRouter)
);
