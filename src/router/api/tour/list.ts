import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Tour } from "../../../model/Tour";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  page: Joi.number().integer().min(1).required(),
  limit: Joi.number().integer().min(1).required(),
  type: Joi.string().optional().allow(null, ""),
});

type IFilter = {
  query: string;
  page: number;
  limit: number;
  type: string;
}

export const tourListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    page,
    limit,
    type,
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
    filters.type = type;
  }

  const count = await Tour.countDocuments(filters);
  const rows = await Tour.find(filters)
    .populate([{
      path: "mainImage",
      model: "Image"
    }, {
      path: "images",
      model: "Image"
    }, {
      path: "tourDays",
      model: "TourDay"
    }, {
      path: "tourVehicles",
      model: "TourVehicle"
    }, {
      path: "tourPackageInclusions",
      model: "TourPackage"
    }, {
      path: "tourPackageExclusions",
      model: "TourPackage"
    }, {
      path: "packages",
      model: "TourPricingOverview"
    }
    ])
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({
      sort: 1
    });

  res.json({
    rows: rows,
    count: count
  });
});

export const apiTourList: IApi = {
  uri: "/api/tour",
  method: "GET",
  query: {
    query: "string | null",
    page: "number",
    limit: "number",
    type: "string | null",
  },
  response: {
    count: "number",
    rows: "ITour[]"
  },
  description: "Tour list api",
  validations: ["Check admin"]
};