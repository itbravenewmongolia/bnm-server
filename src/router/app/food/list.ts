import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Food } from "../../../model/Food";
import { Merchant } from "../../../model/Merchant";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  merchant: Joi.string().optional().allow(null, ""),
  page: Joi.string().required(),
  limit: Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  merchant?: string | null | "";
  page: string;
  limit: string;
}

export const foodListRouter = Router().get("/", appAuth(false), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    merchant,
    page,
    limit
  } = req.query as IQuery;

  const filters: QueryOptions = {
    deletedAt: null
  };

  if (query && query !== "") {
    filters.$or = [{
      name: {
        $regex: new RegExp(query, "i")
      }
    }, {
      description: {
        $regex: new RegExp(query, "i")
      }
    }];
  }

  if (merchant) {
    const merchantId = await Merchant.findById(merchant);
    if (!merchantId) {
      return next(new NotfoundError("Байгууллага олдсонгүй."));
    }
    filters.merchant = merchantId._id;
  }

  const count = await Food.countDocuments(filters);

  const rows = await Food.find(filters)
    .sort({
      sort: 1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path: "images",
      model: "Image",
    }, {
      path: "mainImage",
      model: "Image",
    }, {
      path: "mainVideo",
      model: "Video",
    }, {
      path: "videos",
      model: "Video",
    }, {
      path: "createdBy",
      model: "Admin",
    }])
    .lean();

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const appFoodList: IApi = {
  uri: "/api/foods",
  method: "GET",
  query: {
    query: "string | null",
    merchant: "string",
    page: "number",
    limit: "number",
  },
  response: {
    count: "number",
    rows: "IFood[]"
  },
  description: "Admin food list api",
  validations: ["Check admin", "Check beautifulPlace"]
}