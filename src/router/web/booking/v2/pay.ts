import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../../middlewares/user-auth";
import { validate } from "../../../../middlewares/validate.middleware";
import { setCancelledBookingStatus } from "../../../../utils/bookings/set-cancelled-status";
import { NotfoundError, ValidationError } from "../../../../utils/error-handlers";
import { PAYMENT_METHOD_TYPES } from "../../../../constant/PAYMENT_METHOD_TYPES";
import { BOOKING_STATUS } from "../../../../constant/BOOKING_STATUS";
import { createInvoiceQpay } from "../../../../utils/payments/qpay";
import { createInvoice } from "../../../../utils/invoices/create";
import { createPayment } from "../../../../utils/payments/create";
import { PaymentMethod } from "../../../../model/PaymentMethod";
import { IApi } from "../../../pub/documentation/get-apis";
import { Booking } from "../../../../model/Booking";
import { Payment } from "../../../../model/Payment";
import Joi from "joi";

const schema = Joi.object({
  bookings: Joi.array().items(
    Joi.string().required()
  ).min(1).required(),
  paymentMethod: Joi.string().required(),
});

type IBody = {
  bookings: string[],
  paymentMethod: string,
}

export const bookingPayRouter = Router().post("/v2/pay", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    bookings: bookingIds,
    paymentMethod: paymentMethodId,
  }: IBody = req.body;

  const uniqueBookingIds = [...new Set(bookingIds)];
  const bookings = await Booking.find({
    _id: {
      $in: uniqueBookingIds
    },
    user: req.user
  });

  if (bookings.length !== uniqueBookingIds.length) {
    return next(new NotfoundError("Захиалга олдсонгүй!."));
  }

  if (bookings.some((booking) => booking.status !== BOOKING_STATUS.PENDING.code)) {
    return next(new ValidationError("Зарим захиалга төлбөр хүлээн авах боломжгүй байна."));
  }

  const expiredBookings = bookings.filter((booking) => booking.deadline < new Date());

  for (const booking of expiredBookings) {
    await setCancelledBookingStatus(booking.id);
  }

  if (expiredBookings.length > 0) {
    return next(new ValidationError("Зарим захиалга төлбөр төлөх хугацаа дууссан байна."));
  }

  const merchantIds = [...new Set(bookings.map((booking) => booking.merchant.toString()))];

  if (merchantIds.length > 1) {
    return next(new ValidationError("1ээс илүү байгууллагын  гэр захиалах боломжгүй."));
  }

  const paymentMethod = await PaymentMethod.findOne({
    _id: paymentMethodId,
    isActive: true
  });

  if (!paymentMethod) {
    return next(new ValidationError("Төлбөр төлөх холбоос олдсонгүй.!"));
  }

  const invoice = await createInvoice({
    bookings: bookings,
    user: req.user!
  });

  const payment = await createPayment(invoice, paymentMethod.code);

  for (const booking of bookings) {
    await booking.set({
      payment: payment
    }).save();
  }

  if (paymentMethod.code === PAYMENT_METHOD_TYPES.QPAY) {
    const qpay = await createInvoiceQpay(payment);

    await payment.set({
      qpay: qpay
    }).save();

    const resPayment = await Payment.findById(payment.id);

    res.json(resPayment);

    return;
  }

  res.status(200).json({
    success: false
  });
})

export const webBookingPayV2: IApi = {
  uri: "/web/bookings/v2/pay",
  method: "POST",
  body: {
    bookings: "string[]",
    paymentMethod: "string"
  },
  response: "IPayment",
  description: "Web user pay bookings",
  validations: ["Check user"]
}
