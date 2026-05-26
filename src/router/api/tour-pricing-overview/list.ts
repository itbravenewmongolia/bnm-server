import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { TourPricingOverview } from "../../../model/TourPricingOverview";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Reference } from "../../../model/Reference";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  type: Joi.string().optional().allow(null, ""),
  page: Joi.number().integer().min(1).required(),
  limit: Joi.number().integer().min(1).required()
});

type IFilter = {
  query: string;
  type?: string;
  page: number;
  limit: number;
}

export const tourPricingOverviewListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    type,
    page,
    limit,
  } = req.query as unknown as IFilter;

  const filters: QueryOptions = { deletedAt: null };

  if (query && query !== "") {
    filters.$or = [{
      name: {
        $regex: new RegExp(query, "i")
      }
    }];
  }

  if (type && type !== "") {
    const reference = await Reference.findById(type);
    if (!reference) {
      return next(new ValidationError("Лавлах сан олдсонгүй.!"))
    }
    filters.type = reference._id
  }
  const count = await TourPricingOverview.countDocuments(filters);
  const rows = await TourPricingOverview.find(filters)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({
      sort: 1
    })
    .populate([{
      path: "mainImage",
      model: "Image"
    },
    {
      path: "type",
      model: "Reference"
    }]);

  res.json({
    rows: rows,
    count: count
  });
});

export const apiTourPricingOverviewList: IApi = {
  uri: "/api/tour-pricing-overview",
  method: "GET",
  response: "ITourPricingOverview[]",
  description: "Tour pricing overview list api",
  validations: ["Check admin"]
};