import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { CANCEL_REQUEST_STATUS } from "../../../constant/CANCEL_REQUEST_STATUS";
import { CancelRequest } from "../../../model/CancelRequest";
import { NotfoundError } from "../../../utils/error-handlers";
import { IBooking } from "../../../model/Booking";
import { setCancelledBookingStatus } from "../../../utils/bookings/set-cancelled-status";

const schema = Joi.object({
  status: Joi.string().required().valid(CANCEL_REQUEST_STATUS.CONFIRMED, CANCEL_REQUEST_STATUS.DECLINED),
  adminNote: Joi.string().optional().allow(null, "")
});

type IBody = {
  status: string,
  adminNote?: string | null,
};

export const bookingChangeCancelRequestStatusRouter = Router().put("/cancel/requests/:id/status", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    status,
    adminNote
  }: IBody = req.body;

  const id = req.params.id;

  const cancelRequest = await CancelRequest.findById(id)
    .populate([{
      path: "booking",
      model: "Booking"
    }, {
      path: "user",
      model: "User"
    }]);

  if (!cancelRequest) {
    return next(new NotfoundError("Хүсэлт олдсонгүй."));
  }

  if (status === CANCEL_REQUEST_STATUS.CONFIRMED && cancelRequest.status === CANCEL_REQUEST_STATUS.CONFIRMED) {
    return next(new NotfoundError("Хүсэлт олдсонгүй."));
  }

  if (status === CANCEL_REQUEST_STATUS.DECLINED && cancelRequest.status === CANCEL_REQUEST_STATUS.DECLINED) {
    return next(new NotfoundError("Хүсэлт олдсонгүй."));
  }

  await cancelRequest.set({
    status: status,
    statusDate: new Date(),
    adminNote: adminNote,
    admin: req.admin
  }).save();

  const booking = cancelRequest.booking as IBooking;

  if (status === CANCEL_REQUEST_STATUS.CONFIRMED) {
    await setCancelledBookingStatus(booking.id);
  }

  res.status(200).json({
    success: true
  });
})

export const apiBookingChangeCancelRequestStatus: IApi = {
  uri: "/api/bookings/cancel/requests/:id/status",
  method: "PUT",
  body: {
    status: "CONFIRMED | DECLINED",
    adminNote: "string | null"
  },
  response: {
    success: "boolean",
  },
  description: "Admin bookings change cancel request status api",
  validations: ["Check admin"]
}