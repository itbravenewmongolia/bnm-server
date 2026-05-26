import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IApi } from "../../pub/documentation/get-apis";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { Booking } from "../../../model/Booking";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { QueryOptions } from "mongoose";
import { BOOKING_STATUS } from "../../../constant/BOOKING_STATUS";
import { CancelRequest } from "../../../model/CancelRequest";
import { CANCEL_REQUEST_STATUS } from "../../../constant/CANCEL_REQUEST_STATUS";
import { setCancelledBookingStatus } from "../../../utils/bookings/set-cancelled-status";
import { syncCancelRequestToErp } from "../../../utils/erp-cancel-request";

const schema = Joi.object({
  note: Joi.string().optional().allow(null, ""),
  bankCode: Joi.string().optional().allow(null, ""),
  bankAccountNumber: Joi.string().optional().allow(null, ""),
  bankAccountName: Joi.string().optional().allow(null, ""),
});

type IBody = {
  note?: string | null | "";
  bankCode?: string | null;
  bankAccountNumber?: string | null;
  bankAccountName?: string | null;
}

export const bookingCancelRouter = Router().post("/:id/cancel", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    note,
    bankCode,
    bankAccountNumber,
    bankAccountName,
  }: IBody = req.body;

  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    user: req.user
  };

  const booking = await Booking.findOne(filters);

  if (!booking) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  if (booking.status === BOOKING_STATUS.CANCELED.code) {
    return next(new ValidationError("Аль хэдийн цуцалсан байна."));
  }

  const nextDay = new Date(booking.startDate);

  nextDay.setDate(nextDay.getDate() + 1);

  if (booking.status === BOOKING_STATUS.PAID.code && nextDay < new Date()) {
    return next(new ValidationError("Цуцлах боломжгүй."));
  }

  let cancelRequest = await CancelRequest.findOne({
    user: req.user,
    booking: booking
  });

  if (cancelRequest) {
    return next(new ValidationError("Цуцлах хүсэлт аль хэдийн гаргасан байна."));
  }

  let status = CANCEL_REQUEST_STATUS.CONFIRMED;

  let refundAmount = 0;

  if (booking.status === BOOKING_STATUS.PAID.code) {
    if (!bankAccountNumber || !bankAccountName || !bankCode) {
      return next(new ValidationError("Буцаан олголт хийх банкны мэдээлэл оруулна уу."));
    }

    status = CANCEL_REQUEST_STATUS.PENDING;
    refundAmount = booking.totalAmount;
  }

  cancelRequest = await new CancelRequest({
    user: req.user,
    booking: booking,
    status: status,
    statusDate: new Date(),
    note: note,
    refundAmount: refundAmount,
    requestedBy: "USER",
    bankCode: bankCode ?? null,
    bankAccountNumber: bankAccountNumber ?? null,
    bankAccountName: bankAccountName ?? null,
  }).save();

  if (status === CANCEL_REQUEST_STATUS.CONFIRMED) {
    await setCancelledBookingStatus(booking.id);
  }

  if (status === CANCEL_REQUEST_STATUS.PENDING) {
    await syncCancelRequestToErp(cancelRequest);
  }

  res.status(200).json(cancelRequest);
})

export const appBookingCancel: IApi = {
  uri: "/app/bookings/:id/cancel",
  method: "POST",
  response: "ICancelRequest",
  description: "App user cancel booking",
  validations: ["Check user"]
}