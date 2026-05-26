import { NextFunction, Router } from "express";
import Joi from "joi";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { Payment } from "../../../model/Payment";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  page: Joi.number().required(),
  limit: Joi.number().required(),
  status: Joi.string().valid("PENDING", "PAID", "CANCELED", "FAILED", "").optional().allow(""),
  search: Joi.string().optional().allow(""),
});

type IQuery = {
  page: string;
  limit: string;
  status?: string;
  search?: string;
}

export const invoicePaymentRouter = Router().get("/payments", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, status, search } = req.query as IQuery;

    const filters: Record<string, any> = {
      user: req.user?._id,
    };

    if (status) {
      filters.status = status;
    }

    if (search && search.trim()) {
      filters.description = { $regex: search.trim(), $options: "i" };
    }

    const count = await Payment.countDocuments(filters);
    const rows = await Payment.find(filters)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.status(200).json({ count, rows });
  } catch (err) {
    next(err);
  }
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
