import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { TourGroup } from "../../../model/TourGroup";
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

export const tourGroupListRouter = Router().get("/group", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    page,
    limit,
    type,
  } = req.query as unknown as IFilter;

  const filters: QueryOptions = { deletedAt: null, parent: null };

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

  const count = await TourGroup.countDocuments(filters);
  const rows = await TourGroup.find(filters)
    .populate([{
      path: "tour",
      model: "Tour"
    }])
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

export const apiTourGroupList: IApi = {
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