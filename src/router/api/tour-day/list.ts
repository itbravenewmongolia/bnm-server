import Joi from "joi";
import { QueryOptions } from "mongoose";
import { Request, Response } from "../../../middlewares/admin-auth";
import { auth } from "../../../middlewares/admin-auth";
import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { TourDay } from "../../../model/TourDay";

const schema = Joi.object({
  query : Joi.string().optional().allow(null, ""),
  page : Joi.number().integer().min(1).required(),
  limit: Joi.number().integer().min(1).required()
});

type IFilter = {
    query: string;
    page: number;
    limit: number;
}

export const tourDayListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
  query,
  page,
  limit,
} = req.query as unknown as IFilter;

  const filters: QueryOptions = { deletedAt: null, parent: null };

  if ( query && query !== "") {
    filters.$or = [{
      name: {
        $regex: new RegExp(query, "i")
      }
    }];
  }

  const count = await TourDay.countDocuments(filters);
  const rows = await TourDay.find(filters)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({
      sort: 1
    })
    .populate([
      {
        model: "TourActivities",
        path : "tourActivities"
      },
      {
        model: "BeautifulPlace",
        path : "beautifulPlaces"
      },
      {
        model: "TourActivities",
        path : "que.tourActivities"
      },
      {
        model: "BeautifulPlace",
        path : "que.beautifulPlace"
      },
    ])

  res.json({
    rows   : rows,
    count  : count
  });
});

export const apiTourDayList: IApi = {
  uri: "/api/tour-day",
  method: "GET",
  response: "ITourDay[]",
  description: "Tour day list api",
  validations: ["Check admin"]
};