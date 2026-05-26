import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Commercial } from "../../../model/Commercial";
import { Reference } from "../../../model/Reference";
import { NotfoundError } from "../../../utils/error-handlers";
import { isValidObjectId } from "../../../utils/check-object-id";
import { REFERENCE_TYPE } from "../../../constant";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  type: Joi.string().optional().allow(null),
  page: Joi.string().required(),
  limit: Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  type?: string | null;
  page: string;
  limit: string;
}

export const commercialListRouter = Router().get("/", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    type,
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

  if (type && type !== "" && type !== undefined) {
    if (!isValidObjectId(type)) {
      return next(new NotfoundError("Урд хүнээ Обжэст ид өгнө үү!."));
    }
    const reference = await Reference.findById(type)
    if (!reference) {
      return next(new NotfoundError("Төрлийн лавлагаа олдсонгүй."));
    }
    filters.type = reference._id;
  } else {
    const references = await Reference.find({
      type: REFERENCE_TYPE.COMMERCIAL
    }).select("_id");
    if (references.length) {
      filters.type = { $in: references.map(r => r._id) };
    }
  }

  const count = await Commercial.countDocuments(filters);
  const rows = await Commercial.find(filters)
    .sort({
      sort: 1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path: "mainImage",
      model: "Image",
    }, {
      path: "createdBy",
      model: "Admin",
    }, {
      path: "type",
      model: "Reference",
    }])
    .lean();

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const apiCommercialList: IApi = {
  uri: "/api/commercials",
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