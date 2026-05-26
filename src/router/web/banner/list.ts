import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Banner } from "../../../model/Banner";
import { BANNER_TYPES } from "../../../constant";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  type: Joi.string().valid(...Object.values(BANNER_TYPES)).optional().allow(null),
  isAppScreen: Joi.string().optional().allow(null),
  isHomeScreen: Joi.string().optional().allow(null),
  page: Joi.string().required(),
  limit: Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  type?: string | null;
  isAppScreen?: string | null;
  isHomeScreen?: string | null;
  page: string;
  limit: string;
}

export const bannerListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    type,
    isAppScreen,
    isHomeScreen,
    page,
    limit
  } = req.query as IQuery;

  const filters: QueryOptions = {
    deletedAt: null,
    isActive: true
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

  if (isAppScreen) {
    filters.isAppScreen = isAppScreen === "true";
  }

  if (isHomeScreen) {
    filters.isHomeScreen = isHomeScreen === "true";
  }

  if (type) {
    filters.type = type;
  }

  const count = await Banner.countDocuments(filters);

  const rows = await Banner.find(filters)
    .sort({
      _id: -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path: "images",
      model: "Image",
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

export const webBannerList: IApi = {
  uri: "/web/banners",
  method: "GET",
  query: {
    query: "string | null",
    type: "string | null",
    isAppScreen: "string | null",
    isHomeScreen: "string | null",
    page: "number",
    limit: "number",
  },
  response: {
    count: "number",
    rows: "IBanner[]"
  },
  description: "Admin banner list api",
  validations: ["Check admin", "Check type"]
}