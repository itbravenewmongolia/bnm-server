import { Router } from "express";
import { bookingBookRouter } from "./book";
import { bookingCancelRouter } from "./cancel";
import { bookingGetPriceDetailRouter } from "./get-price-detail";
import { bookingListRouter } from "./list";
import { bookingPayRouter } from "./pay";
import { bookingGetRouter } from "./get";
import { bookingV2Router } from "./v2";

export const bookingRouter = Router();

bookingRouter.use(
  Router()
    .use(bookingBookRouter)
    .use(bookingCancelRouter)
    .use(bookingGetPriceDetailRouter)
    .use(bookingGetRouter)
    .use(bookingListRouter)
    .use(bookingPayRouter)
    .use(bookingV2Router)
)
