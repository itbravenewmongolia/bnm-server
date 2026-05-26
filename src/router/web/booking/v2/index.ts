import { Router } from "express";
import { bookingBookRouter } from "./book";
import { bookingV2CancelRouter } from "./cancel";
import { bookingV2GetRouter } from "./get";
import { bookingPayRouter } from "./pay";
import { bookingPayAllRouter } from "./pay-all";
import { bookingPayByIdRouter } from "./pay-by-id";

export const bookingV2Router = Router();

bookingV2Router.use(
  Router()
    .use(bookingBookRouter)
    .use(bookingV2GetRouter)
    .use(bookingV2CancelRouter)
    .use(bookingPayRouter)
    .use(bookingPayAllRouter)
    .use(bookingPayByIdRouter)
);
