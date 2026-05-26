import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../../middlewares/user-auth";
import { NotfoundError, ValidationError } from "../../../../utils/error-handlers";
import { validate } from "../../../../middlewares/validate.middleware";
import { Booking } from "../../../../model/Booking";
import { CancelRequest } from "../../../../model/CancelRequest";
import { BOOKING_STATUS } from "../../../../constant/BOOKING_STATUS";
import { CANCEL_REQUEST_STATUS } from "../../../../constant/CANCEL_REQUEST_STATUS";
import { setCancelledBookingStatus } from "../../../../utils/bookings/set-cancelled-status";
import { syncCancelRequestToErp } from "../../../../utils/erp-cancel-request";
import { calculateRefundAmount } from "../../../../utils/bookings/calculate-refund";
import { QueryOptions } from "mongoose";
import { IApi } from "../../../pub/documentation/get-apis";
import Joi from "joi";

const schema = Joi.object({
  note: Joi.string().optional().allow(null, ""),
  bankName: Joi.string().optional().allow(null, ""),
  iban: Joi.string().optional().allow(null, ""),
  bankAccountNumber: Joi.string().optional().allow(null, ""),
  bankAccountName: Joi.string().optional().allow(null, ""),
});

type IBody = {
  note?: string | null | "";
  bankName?: string | null;
  iban?: string | null;
  bankAccountNumber?: string | null;
  bankAccountName?: string | null;
};

export const bookingV2CancelRouter = Router().post("/v2/:id/cancel", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      note,
      bankName,
      iban,
      bankAccountNumber,
      bankAccountName,
    }: IBody = req.body;

    const id = req.params.id;

    const filters: QueryOptions = {
      _id: id,
      user: req.user,
    };

    const booking = await Booking.findOne(filters);

    if (!booking) {
      return next(new NotfoundError("Гэр олдсонгүй."));
    }

    if (booking.status === BOOKING_STATUS.CANCELED.code) {
      return next(new ValidationError("Аль хэдийн цуцалсан байна."));
    }

    if (booking.status === BOOKING_STATUS.CANCEL_REQUESTED.code) {
      return next(new ValidationError("Цуцлах хүсэлт аль хэдийн гаргасан байна."));
    }

    const nextDay = new Date(booking.startDate);
    nextDay.setDate(nextDay.getDate() + 1);

    if (booking.status === BOOKING_STATUS.PAID.code && nextDay < new Date()) {
      return next(new ValidationError("Цуцлах боломжгүй."));
    }

    const existingCancelRequest = await CancelRequest.findOne({
      user: req.user,
      booking: booking._id,
    });

    if (existingCancelRequest) {
      return next(new ValidationError("Цуцлах хүсэлт аль хэдийн гаргасан байна."));
    }

    let status = CANCEL_REQUEST_STATUS.CONFIRMED;
    let refundAmount = 0;

    if (booking.status === BOOKING_STATUS.PAID.code) {
      if (!bankAccountNumber || !bankAccountName || !bankName) {
        return next(new ValidationError("Буцаан олголт хийх банкны мэдээлэл оруулна уу."));
      }

      status = CANCEL_REQUEST_STATUS.PENDING;
      refundAmount = booking.cancellationPolicy
        ? calculateRefundAmount(booking.cancellationPolicy, booking.totalAmount, booking.startDate)
        : booking.totalAmount;
    }

    const cancelRequest = await new CancelRequest({
      user: req.user,
      booking: booking._id,
      status: status,
      statusDate: new Date(),
      note: note,
      refundAmount: refundAmount,
      requestedBy: "USER",
      bankCode: bankName ?? null,
      iban: iban ?? null,
      bankAccountNumber: bankAccountNumber ?? null,
      bankAccountName: bankAccountName ?? null,
    }).save();

    if (status === CANCEL_REQUEST_STATUS.CONFIRMED) {
      await setCancelledBookingStatus(booking.id);
    }

    if (status === CANCEL_REQUEST_STATUS.PENDING) {
      await Booking.updateOne(
        { _id: booking._id },
        { $set: { status: BOOKING_STATUS.CANCEL_REQUESTED.code, statusDate: new Date() } }
      );
      await syncCancelRequestToErp(cancelRequest);
    }

    res.status(200).json(cancelRequest);
  } catch (err) {
    next(err);
  }
});

export const webBookingCancelV2: IApi = {
  uri: "/web/bookings/v2/:id/cancel",
  method: "POST",
  response: "ICancelRequest",
  description: "Web user cancel booking (multi-item / v2 flow)",
  validations: ["Check user"],
};
