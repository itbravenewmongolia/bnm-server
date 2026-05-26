import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { Booking } from "../../../model/Booking";
import { BOOKING_STATUS } from "../../../constant/BOOKING_STATUS";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { PaymentMethod } from "../../../model/PaymentMethod";
import { createInvoice } from "../../../utils/invoices/create";
import { createPayment } from "../../../utils/payments/create";
import { PAYMENT_METHOD_TYPES } from "../../../constant/PAYMENT_METHOD_TYPES";
import { createInvoiceQpay } from "../../../utils/payments/qpay";
import { Payment } from "../../../model/Payment";
import { setCancelledBookingStatus } from "../../../utils/bookings/set-cancelled-status";

const schema = Joi.object({
  paymentMethod: Joi.string().required(),
});

type IBody = {
  paymentMethod: string,
}

export const bookingPayRouter = Router().post("/v1/:id/pay", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    paymentMethod: paymentMethodId,
  }: IBody = req.body;

  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    user: req.user
  };

  const booking = await Booking.findOne(filters);

  if (!booking) {
    return next(new NotfoundError("Захиалга олдсонгүй."));
  }

  if (booking.status !== BOOKING_STATUS.PENDING.code) {
    return next(new ValidationError("Шинэ захиалгын төлбөрийг төлөх боломжтой."));
  }

  if (booking.deadline < new Date()) {
    await setCancelledBookingStatus(booking.id);

    return next(new ValidationError("Захиалгын төлбөр төлөх хугацаа өнгөрсөн байна."));
  }

  const paymentMethod = await PaymentMethod.findOne({
    _id: paymentMethodId,
    isActive: true
  });

  if (!paymentMethod) {
    return next(new ValidationError("Төлбөрийн хэрэгсэл олдсонгүй."));
  }

  const invoice = await createInvoice({
    booking: booking,
    user: req.user!
  });

  const payment = await createPayment(invoice, paymentMethod.code);

  await booking.set({
    payment: payment
  }).save();

  if (paymentMethod.code === PAYMENT_METHOD_TYPES.QPAY) {
    console.log("PAYMENT_METHOD_TYPES.QPAY", PAYMENT_METHOD_TYPES.QPAY);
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

export const appBookingPay: IApi = {
  uri: "/app/bookings/:id/pay",
  method: "POST",
  body: {
    paymentMethod: "string"
  },
  response: "IPayment",
  description: "App user pay booking",
  validations: ["Check user"]
}