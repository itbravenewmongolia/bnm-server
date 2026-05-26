import { Router } from "express";
import { invoiceSendRouter } from "./send";
import { invoiceListRouter } from "./list";

export const apiInvoiceRouter = Router();

apiInvoiceRouter.use(Router().use(invoiceListRouter));
apiInvoiceRouter.use(Router().use(invoiceSendRouter));
