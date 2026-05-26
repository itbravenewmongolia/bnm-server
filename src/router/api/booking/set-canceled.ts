import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { Booking } from "../../../model/Booking";
import { NotfoundError } from "../../../utils/error-handlers";
import { BOOKING_STATUS } from "../../../constant/BOOKING_STATUS";
import { CancelRequest } from "../../../model/CancelRequest";
import { CANCEL_REQUEST_STATUS } from "../../../constant/CANCEL_REQUEST_STATUS";
import { setCancelledBookingStatus } from "../../../utils/bookings/set-cancelled-status";

const schema = Joi.object({
  adminNote: Joi.string().optional().allow(null, "")
});

type IBody = {
  adminNote?: string | null | ""
}

export const bookingSetCanceledRouter = Router().put("/:id/status/canceled", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const {
    adminNote
  }: IBody = req.body;

  const booking = await Booking.findById(id);

  if (!booking) {
    return next(new NotfoundError("Захиалга олдсонгүй."));
  }

  if (booking.status === BOOKING_STATUS.CANCELED.code) {
    return next(new NotfoundError("Захиалга цуцлагдсан байна."));
  }

  let refundAmount = booking.totalAmount;

  if (booking.status === BOOKING_STATUS.PENDING.code) {
    refundAmount = 0;
  }

  const cancelRequest = await new CancelRequest({
    user: booking.user,
    booking: booking,
    status: CANCEL_REQUEST_STATUS.CONFIRMED,
    statusDate: new Date(),
    adminNote: adminNote,
    refundAmount: refundAmount,
    requestedBy: "ADMIN",
    admin: req.admin
  }).save();

  await setCancelledBookingStatus(booking.id);

  res.status(200).json(cancelRequest);
})

export const apiBookingSetCanceled: IApi = {
  uri: "/api/bookings/:id/status/canceled",
  method: "PUT",
  body: {
    adminNote: "string | null"
  },
  response: "cancelRequest",
  description: "Admin bookings set canceled",
  validations: ["Check admin"]
}