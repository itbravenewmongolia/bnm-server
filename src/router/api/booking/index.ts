import { Router } from "express";
import { bookingCancelRequestsRouter } from "./cancel-requests";
import { bookingChangeCancelRequestStatusRouter } from "./change-cancel-request-status";
import { bookingGetRouter } from "./get";
import { bookingListRouter } from "./list";
import { bookingSetCanceledRouter } from "./set-canceled";
import { bookingSetPaidRouter } from "./set-paid";

export const bookingRouter = Router();

bookingRouter.use(
  Router()
    .use(bookingCancelRequestsRouter)
    .use(bookingChangeCancelRequestStatusRouter)
    .use(bookingGetRouter)
    .use(bookingListRouter)
    .use(bookingSetCanceledRouter)
    .use(bookingSetPaidRouter)
)