import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { checkQpayInvoice } from "../../../utils/payments/qpay";
import { confirmPayment } from "../../../utils/payments/confirm";
import { IApi } from "../../pub/documentation/get-apis";
import { Invoice } from "../../../model/Invoice";
import { Payment } from "../../../model/Payment";

export const invoiceCheckRouter = Router().get("/:id/check", appAuth(true), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const invoice = await Invoice.findOne({
    _id: id,
    user: req.user
  });

  if (!invoice) {
    return next(new NotfoundError("Нэхэмжлэл олдсонгүй."));
  }

  let payment = await Payment.findOne({
    invoice: invoice._id,
    user: req.user
  }).sort({
    createdAt: -1
  });

  if (!payment) {
    res.status(200).json({
      invoice,
      payment: null,
      qpay: null,
      checked: false
    });
    return;
  }

  let qpay: any = null;
  let checked = false;

  if (payment.qpayInvoiceId) {
    qpay = await checkQpayInvoice(payment.qpayInvoiceId);
    checked = true;

    if (qpay?.payment_status === "PAID") {
      await confirmPayment(payment.id);

      payment = await Payment.findById(payment.id);
    }
  }

  const refreshedInvoice = await Invoice.findById(invoice.id)
    .populate([{
      path: "booking",
      model: "Booking"
    }, {
      path: "bookings",
      model: "Booking"
    }]);

  res.status(200).json({
    invoice: refreshedInvoice,
    payment,
    qpay,
    checked
  });
});

export const appInvoiceCheck: IApi = {
  uri: "/app/invoices/:id/check",
  method: "GET",
  response: {
    invoice: "IInvoice",
    payment: "IPayment | null",
    qpay: "any",
    checked: "boolean"
  },
  description: "App user check invoice status",
  validations: ["Check user"]
};
