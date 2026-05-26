import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Invoice } from "../../../model/Invoice";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  page: Joi.string().required(),
  limit: Joi.string().required(),
  status: Joi.string().optional().allow(null, ""),
  query: Joi.string().optional().allow(null, ""),
});

export const invoiceListRouter = Router().get(
  "/",
  auth,
  validate(schema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, status, query } = req.query as {
        page: string;
        limit: string;
        status?: string | null;
        query?: string | null;
      };

      const filters: Record<string, any> = { deletedAt: null };

      if (status) {
        filters.status = status;
      }

      if (query && query !== "") {
        filters.$or = [
          { name: { $regex: query, $options: "i" } },
          { email: { $regex: query, $options: "i" } },
          { code: { $regex: query, $options: "i" } },
        ];
      }

      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);

      const [count, rows] = await Promise.all([
        Invoice.countDocuments(filters),
        Invoice.find(filters)
          .sort({ createdAt: -1 })
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum),
      ]);

      res.status(200).json({ count, rows });
    } catch (err) {
      next(err);
    }
  }
);

export const apiInvoiceList: IApi = {
  uri: "/api/invoices",
  method: "GET",
  response: { count: "number", rows: "IInvoice[]" },
  description: "Admin: list invoices",
  validations: ["Check admin"],
};
