import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourGroup } from "../../../model/TourGroup";
import { Tour } from "../../../model/Tour";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  tour: Joi.string().optional().allow(null, ""),
  status: Joi.string().optional().allow(null, ""),
  page: Joi.number().integer().min(1).required(),
  limit: Joi.number().integer().min(1).required(),
  type: Joi.string().optional().allow(null, ""),
  startDate: Joi.string().optional().allow(null),
  endDate: Joi.string().optional().allow(null)
});

type IFilter = {
  query: string;
  tour?: string;
  status?: string;
  page: number;
  limit: number;
  type: string;
  startDate?: string | null,
  endDate?: string | null
}

export const tourGroupListRouter = Router().get("/group", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    tour: tId,
    status,
    page,
    limit,
    type,
    startDate,
    endDate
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

  if (status && status !== "") {
    filters.status = status;
  }

  if (startDate) {
    filters.endDate = {
      $gt: startDate
    };
  }

  if (endDate) {
    filters.startDate = {
      $lte: endDate
    };
  }

  if (tId) {
    const tour = await Tour.findById(tId);
    if (!tour) {
      return next(new ValidationError("Аялал олдсонгүй.!"));
    }

    const childTours = await Tour.find({
      parent: tour._id
    }).select("_id");

    const tourIds = [tour._id, ...childTours.map(t => t._id)];

    filters.tour = childTours.length ? { $in: tourIds } : tour._id;
  }
  const count = await TourGroup.countDocuments(filters);
  const rows = await TourGroup.find(filters)
    .populate([{
      path: "tour",
      model: "Tour",
      populate: {
        model: "Image",
        path: "profile"
      }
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

export const webTourGroupList: IApi = {
  uri: "/web/tour",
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