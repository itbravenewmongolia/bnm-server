import { NextFunction, Router } from "express";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { PaymentMethod } from "../../../model/PaymentMethod";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  page: Joi.string().required(),
  limit: Joi.string().required(),
});

type IQuery = {
  query?: string | null;
  page: string;
  limit: string;
}

export const paymentMethodListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    page,
    limit,
  } = req.query as IQuery;

  const filters: QueryOptions = {
    deletedAt: null,
  };

  if (query && query !== "") {
    filters.$or = [{
      name: {
        $regex: new RegExp(query, "i"),
      }
    }, {
      code: {
        $regex: new RegExp(query, "i"),
      }
    }];
  }

  const count = await PaymentMethod.countDocuments(filters);
  const rows = await PaymentMethod.find(filters)
    .sort({
      _id: -1,
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate({
      model: "Image",
      path: "image"
    })

  res.status(200).json({
    count,
    rows,
  });
});

export const apiPaymentMethodList: IApi = {
  uri: "/api/payment-methods",
  method: "GET",
  query: {
    query: "string | null",
    page: "number",
    limit: "number",
  },
  response: {
    count: "number",
    rows: "IPaymentMethod[]",
  },
  description: "Admin payment method list api",
  validations: ["Check admin"],
};
