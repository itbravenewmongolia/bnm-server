import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { Booking } from "../../../model/Booking";
import { NotfoundError } from "../../../utils/error-handlers";
import { BOOKING_STATUS } from "../../../constant/BOOKING_STATUS";
import { confirmPayment } from "../../../utils/payments/confirm";
import { setPaidBookingStatus } from "../../../utils/bookings/set-paid-status";

export const bookingSetPaidRouter = Router().put("/:id/status/paid", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const booking = await Booking.findById(id);

  if (!booking) {
    return next(new NotfoundError("Захиалга олдсонгүй."));
  }

  if (booking.status === BOOKING_STATUS.PAID.code) {
    return next(new NotfoundError("Төлбөр төлөгдсөн байна."));
  }

  if (booking.payment) {
    await confirmPayment(booking.payment.toString());

    res.json({
      success: true
    });

    return;
  }

  await setPaidBookingStatus(booking.id);

  res.status(200).json({
    success: true
  });
})

export const apiBookingSetPaid: IApi = {
  uri: "/api/bookings/:id/status/paid",
  method: "PUT",
  response: {
    success: "true"
  },
  description: "Admin bookings set paid",
  validations: ["Check admin"]
}