import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { TourPackage } from "../../../model/TourPackage";
import { IApi } from "../../pub/documentation/get-apis";
import { TOUR_PACKAGE_TYPES } from "../../../constant/TOUR_PACKAGE_TYPES";

const schema = Joi.object({
  query : Joi.string().optional().allow(null, ""),
  page : Joi.number().integer().min(1).required(),
  limit: Joi.number().integer().min(1).required(),
  type: Joi.string().valid(...Object.values(TOUR_PACKAGE_TYPES)).optional().allow(null, ""),
});

type IFilter = {
    query: string;
    page: number;
    limit: number;
    type: string | null;
}

export const tourPackageListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
  query,
  page,
  limit,
  type,
} = req.query as unknown as IFilter;

  const filters: QueryOptions = { deletedAt: null, parent: null };

  if ( query && query !== "") {
    filters.$or = [{
      name: {
        $regex: new RegExp(query, "i")
      }
    }];
  }

  if (type && type !== "") {
    filters.type = type;
    filters.$or = [{
      type: {
        $regex: new RegExp(type, "i")
      }
    }];
  }

  const count = await TourPackage.countDocuments(filters);
  const rows = await TourPackage.find(filters)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({
      sort: 1
    });

  res.json({
    rows   : rows,
    count  : count
  });
});

export const apiTourPackageList: IApi = {
  uri: "/api/tour-package",
  method: "GET",
  query: {
    query: "string",
    type: "string",
    page: "number",
    limit: "number",
  },
  response: "ITourPackage[]",
  description: "Tour package list api",
  validations: ["Check admin"]
};