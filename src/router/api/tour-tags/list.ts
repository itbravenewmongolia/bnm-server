import Joi from "joi";
import { QueryOptions } from "mongoose";
import { Request, Response } from "../../../middlewares/admin-auth";
import { auth } from "../../../middlewares/admin-auth";
import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { TourTag } from "../../../model/TourTag";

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

export const tourTagsListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    page,
    limit,
  } = req.query as unknown as IFilter;

  const filters: QueryOptions = { deletedAt: null, parent: null };

  if (query && query !== "") {
    filters.$or = [{
      name: {
        $regex: new RegExp(query, "i")
      }
    }];
  }

  const count = await TourTag.countDocuments(filters);
  const rows = await TourTag.find(filters)
    .populate([{
      path: "icon",
      model: "Image"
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

export const apiTourTagsList: IApi = {
  uri: "/api/tour-tags",
  method: "GET",
  response: "ITrourTags[]",
  description: "Tour tags list api",
  validations: ["Check admin"]
};