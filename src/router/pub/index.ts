import { Router } from "express";
import { documentationRouter } from "./documentation";
import { paymentRouter } from "./payment";
import { fixRouter } from "./fix.ts";
import { languageRouter } from "./languague";
import { pubInvoiceRouter } from "./invoice";
export const pubRouter = Router();

pubRouter.use(
  "/documentations",
  Router()
    .use(documentationRouter)
)

pubRouter.use(
  "/payments",
  Router()
    .use(paymentRouter)
)

pubRouter.use(
  "/fix",
  Router()
    .use(fixRouter)
)

pubRouter.use(
  "/language",
  Router()
    .use(languageRouter)
)

pubRouter.use(
  "/invoices",
  Router()
    .use(pubInvoiceRouter)
)