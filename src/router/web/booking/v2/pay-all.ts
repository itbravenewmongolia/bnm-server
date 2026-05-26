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

export const bookingPayAllRouter = Router().post("/v2/pay-all", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    paymentMethod: paymentMethodId,
  }: IBody = req.body;

  const bookings = await Booking.find({
    user: req.user,
    status: BOOKING_STATUS.PENDING.code,
  }).sort({
    _id: 1,
  });

  if (bookings.length === 0) {
    return next(new NotfoundError("Захиалга олдсонгүй!."));
  }

  const expiredBookings = bookings.filter((booking) => booking.deadline < new Date());

  for (const booking of expiredBookings) {
    await setCancelledBookingStatus(booking.id);
  }

  if (expiredBookings.length > 0) {
    return next(new ValidationError("Захилга төлөх хугацаа дууссан байна!."));
  }

  const merchantIds = [...new Set(bookings.map((booking) => booking.merchant.toString()))];

  if (merchantIds.length > 1) {
    return next(new ValidationError("1ээс олон байгууллагын гэр захиалах боломжгүй!."));
  }

  const paymentMethod = await PaymentMethod.findOne({
    _id: paymentMethodId,
    isActive: true
  });

  if (!paymentMethod) {
    return next(new ValidationError("Төлбөр төлөх холбоос олдсонгүй!"));
  }

  const invoice = await createInvoice({
    bookings,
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
});

export const webBookingPayAllV2: IApi = {
  uri: "/web/bookings/v2/pay-all",
  method: "POST",
  body: {
    paymentMethod: "string"
  },
  response: "IPayment",
  description: "Web user pay all pending bookings",
  validations: ["Check user"]
}
