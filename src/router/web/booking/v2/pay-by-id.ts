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
  paymentMethod: Joi.string().required(),
});

type IBody = {
  paymentMethod: string,
}

export const bookingPayByIdRouter = Router().post("/v2/:id/pay", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    paymentMethod: paymentMethodId,
  }: IBody = req.body;

  const id = req.params.id;

  const booking = await Booking.findOne({
    _id: id,
    user: req.user
  });

  if (!booking) {
    return next(new NotfoundError("Ð—Ð°Ñ…Ð¸Ð°Ð»Ð³Ð° Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹."));
  }

  if (booking.status !== BOOKING_STATUS.PENDING.code) {
    return next(new ValidationError("Захиалга төлөх болохжгүй байна."));
  }

  if (booking.deadline < new Date()) {
    await setCancelledBookingStatus(booking.id);

    return next(new ValidationError("Захиалга төлөх хугацаа дууссан байна!."));
  }

  const paymentMethod = await PaymentMethod.findOne({
    _id: paymentMethodId,
    isActive: true
  });

  if (!paymentMethod) {
    return next(new ValidationError("Төлбөр төлөх холбоос олдсонгүй!"));
  }

  const invoice = await createInvoice({
    booking,
    user: req.user!
  });

  const payment = await createPayment(invoice, paymentMethod.code);

  await booking.set({
    payment: payment
  }).save();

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
});

export const webBookingPayByIdV2: IApi = {
  uri: "/web/bookings/v2/:id/pay",
  method: "POST",
  body: {
    paymentMethod: "string"
  },
  response: "IPayment",
  description: "Web user pay booking by id",
  validations: ["Check user"]
}
