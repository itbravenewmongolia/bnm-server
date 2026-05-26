import { Router } from "express";
import { bookingBookRouter } from "./book";
import { bookingCancelRouter } from "./cancel";
import { bookingGetPriceDetailRouter } from "./get-price-detail";
import { bookingListRouter } from "./list";
import { bookingPayRouter } from "./pay";
import { bookingGetRouter } from "./get";
import { bookingBookRouter as bookingBookRouterV2 } from "./v2/book";
import { bookingPayRouter as bookingPayRouterV2 } from "./v2/pay";
import { bookingPayAllRouter } from "./v2/pay-all";
import { bookingPayByIdRouter } from "./v2/pay-by-id";
import { bookingV2CancelRouter } from "./v2/cancel";

export const bookingRouter = Router();

bookingRouter.use(
  Router()
    .use(bookingBookRouter)
    .use(bookingCancelRouter)
    .use(bookingGetPriceDetailRouter)
    .use(bookingGetRouter)
    .use(bookingListRouter)
    .use(bookingPayRouter)
    .use(bookingBookRouterV2)
    .use(bookingPayRouterV2)
    .use(bookingPayAllRouter)
    .use(bookingPayByIdRouter)
    .use(bookingV2CancelRouter)
)
