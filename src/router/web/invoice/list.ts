import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { INVOICE_STATUS } from "../../../constant/INVOICE_STATUS";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { Invoice } from "../../../model/Invoice";
import { Payment } from "../../../model/Payment";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  page: Joi.number().required(),
  limit: Joi.number().required(),
  status: Joi.string().optional().allow(null).valid(
    INVOICE_STATUS.PENDING.code,
    INVOICE_STATUS.PAID.code,
    INVOICE_STATUS.CANCELED.code
  ),
  query: Joi.string().optional().allow(null, "")
});

type IQuery = {
  page: string;
  limit: string;
  status?: string | null;
  query?: string | null;
}

export const invoiceListRouter = Router().get("/", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    page,
    limit,
    status,
    query
  } = req.query as IQuery;

  const filters: QueryOptions = {
    user: req.user
  };

  if (status) {
    filters.status = status;
  }

  if (query && query !== "") {
    filters.$or = [{
      code: {
        $regex: query,
        $options: "i"
      }
    }, {
      description: {
        $regex: query,
        $options: "i"
      }
    }, {
      receiverName: {
        $regex: query,
        $options: "i"
      }
    }];
  }

  const count = await Invoice.countDocuments(filters);
  const rows = await Invoice.find(filters)
    .sort({
      createdAt: -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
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

  const invoiceIds = rows.map((row) => row._id);
  const payments = await Payment.find({
    invoice: {
      $in: invoiceIds
    }
  }).sort({
    createdAt: -1
  });

  const paymentMap = new Map(payments.map((payment) => [payment.invoice.toString(), payment]));

  res.status(200).json({
    count,
    rows: rows.map((row) => ({
      ...row.toJSON(),
      payment: paymentMap.get(row.id) || null
    }))
  });
});

export const webInvoiceList: IApi = {
  uri: "/web/invoices",
  method: "GET",
  query: {
    page: "number",
    limit: "number",
    status: "PENDING | PAID | CANCELED",
    query: "string | null"
  },
  response: {
    count: "number",
    rows: "IInvoice[]"
  },
  description: "Web user invoice list",
  validations: ["Check user"]
};
