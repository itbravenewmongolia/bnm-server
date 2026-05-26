import { Router } from "express";
import { pubInvoiceGetRouter } from "./get";
import { pubInvoiceTdbRouter } from "./tdb";
import { pubInvoiceReceiptRouter } from "./receipt";
import { pubInvoiceStatusRouter } from "./status";

export const pubInvoiceRouter = Router();

pubInvoiceRouter.use(Router().use(pubInvoiceReceiptRouter).use(pubInvoiceTdbRouter).use(pubInvoiceStatusRouter).use(pubInvoiceGetRouter));
