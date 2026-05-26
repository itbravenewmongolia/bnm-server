import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Tour } from "../../../model/Tour";
import { IApi } from "../../pub/documentation/get-apis";
import { TOURS_TYPES } from "../../../constant/TOURS_TYPES";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  page: Joi.number().integer().min(1).required(),
  limit: Joi.number().integer().min(1).required()
});

type IFilter = {
  query: string;
  page: number;
  limit: number;
}

export const tourListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    page,
    limit,
  } = req.query as unknown as IFilter;

  const filters: QueryOptions = { deletedAt: null, type: TOURS_TYPES.DAYLIGHT_DISCOVERIES.code };

  if (query && query !== "") {
    filters.$or = [{
      name: {
        $regex: new RegExp(query, "i")
      }
    }];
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
    }, {
      path: "highlights.image",
      model: "Image",
    }, {
      path: "highlights.images",
      model: "Image",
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
  uri: "/api/day-light-tour",
  method: "GET",
  response: "ITour[]",
  description: "Day-light tour list api",
  validations: ["Check admin"]
};
