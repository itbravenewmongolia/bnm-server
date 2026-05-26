import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Reference } from "../../../model/Reference";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  type: Joi.string().optional().allow(null),
  isAppScreen: Joi.string().optional().allow(null),
  isHomeScreen: Joi.string().optional().allow(null),
  reference: Joi.string().optional().allow(null),
  page: Joi.string().required(),
  limit: Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  type?: string | null;
  isAppScreen?: string | null;
  isHomeScreen?: string | null;
  reference?: string | null;
  page: string;
  limit: string;
}

export const beautifulPlaceListRouter = Router().get("/", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    type,
    isAppScreen,
    isHomeScreen,
    reference: referenceId,
    page,
    limit
  } = req.query as IQuery;

  const filters: QueryOptions = {
    deletedAt: null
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
    filters.reference = null;
  }

  if (referenceId && referenceId !== "") {
    const reference = await Reference.findById(referenceId);
    if (!reference) {
      return next(new NotfoundError("Лавлах сан олдсонгүй."));
    }
    filters.reference = reference._id;
  }

  const count = await BeautifulPlace.countDocuments(filters);

  const rows = await BeautifulPlace.find(filters)
    .sort({
      sort: 1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path: "images",
      model: "Image",
    }, {
      path: "mainImage",
      model: "Image",
    }, {
      path: "createdBy",
      model: "Admin",
    }, {
      path: "reference",
      model: "Reference",
    }])
    .lean();

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const webBeautifulPlaceList: IApi = {
  uri: "/web/beautiful-places",
  method: "GET",
  query: {
    query: "string | null",
    type: "string | null",
    isAppScreen: "string | null",
    isHomeScreen: "string | null",
    reference: "string | null",
    page: "number",
    limit: "number",
  },
  response: {
    count: "number",
    rows: "IBeautifulPlace[]"
  },
  description: "Admin beautiful place list api",
  validations: ["Check admin", "Check type"]
}