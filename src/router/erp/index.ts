import { Router } from "express";
import { propertyRouter } from "./property";
import { merchantRouter } from "./merchant";
import { foodRouter } from "./food";
import { productErpRouter } from "./product";
import { serviceErpRouter } from "./service";
import { erpMailerRouter } from "./mailer/nomadic";
import { erpCancelRequestRouter } from "./booking/cancel-request";

export const erpRouter = Router();

erpRouter.use(
  "/properties",
  Router()
    .use(propertyRouter)
)

erpRouter.use(
  "/merchants",
  Router()
    .use(merchantRouter)
)

erpRouter.use(
  "/foods",
  Router()
    .use(foodRouter)
)

erpRouter.use(
  "/products",
  Router()
    .use(productErpRouter)
)

erpRouter.use(
  "/services",
  Router()
    .use(serviceErpRouter)
)

erpRouter.use(
  "/mailers",
  Router()
    .use(erpMailerRouter)
)

erpRouter.use(
  "/cancel-requests",
  Router()
    .use(erpCancelRequestRouter)
)