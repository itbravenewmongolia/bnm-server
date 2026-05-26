import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { TourGroup } from "../../../model/TourGroup";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { ValidationError } from "../../../utils/error-handlers";
import { TourGroupUser } from "../../../model/TourGroupUser";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  groupTour: Joi.string().required(),
  page: Joi.number().integer().min(1).required(),
  limit: Joi.number().integer().min(1).required(),
});

type IFilter = {
  query: string;
  groupTour: string;
  page: number;
  limit: number;
}

export const tourGroupUserListRouter = Router().get("/group/users", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    groupTour: groupTourId,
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

  const tourGroup = await TourGroup.findById(groupTourId);
  if (!tourGroup) {
    return next(new ValidationError("Бүлэг аялал олсдонгүй.!"))
  }
  filters.tourGroup = tourGroup._id

  const count = await TourGroupUser.countDocuments(filters);
  const rows = await TourGroupUser.find(filters)
    .populate([{
      path: "tourGroup",
      model: "TourGroup"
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
    groupTour: "string | null",
  },
  response: {
    count: "number",
    rows: "ITour[]"
  },
  description: "Tour list api",
  validations: ["Check admin"]
};