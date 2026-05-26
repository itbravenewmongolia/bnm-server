import { NextFunction, Router } from "express";
import { QueryOptions } from "mongoose";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { Invoice } from "../../../model/Invoice";
import { Payment } from "../../../model/Payment";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

export const invoiceGetRouter = Router().get("/:id", appAuth(true), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    user: req.user
  };

  const invoice = await Invoice.findOne(filters)
    .populate([{
      path: "booking",
      model: "Booking",
      populate: [{
        path: "merchant",
        model: "Merchant"
      }, {
        path: "payment",
        model: "Payment"
      }]
    }, {
      path: "bookings",
      model: "Booking",
      populate: [{
        path: "merchant",
        model: "Merchant"
      }, {
        path: "payment",
        model: "Payment"
      }]
    }]);

  if (!invoice) {
    return next(new NotfoundError("Нэхэмжлэл олдсонгүй!"));
  }

  const payment = await Payment.findOne({
    invoice: invoice._id
  }).sort({
    createdAt: -1
  });

  res.status(200).json({
    ...invoice.toJSON(),
    payment: payment || null
  });
});

export const webInvoiceGet: IApi = {
  uri: "/web/invoices/:id",
  method: "GET",
  response: "IInvoice",
  description: "Web user invoice get",
  validations: ["Check user"]
};
