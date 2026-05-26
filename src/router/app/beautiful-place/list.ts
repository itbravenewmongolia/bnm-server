import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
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
  beautifulPlaceCount: Joi.string().optional().allow(null),
  reference: Joi.string().optional().allow(null),
  page: Joi.string().required(),
  limit: Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  type?: string | null;
  reference?: string | null;
  beautifulPlaceCount?: string | null;
  page: string;
  limit: string;
};

export const beautifulPlaceListRouter = Router().get("/", appAuth(false), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { query, type, beautifulPlaceCount, reference: rid, page, limit } = req.query as IQuery;

  const filters: QueryOptions = {
    deletedAt: null,
    isAppScreen: true
  };

  if (rid) {
    filters.reference = rid;
    const reference = await Reference.findOne({
      name: rid,
      type: type
    });
    if (!reference) {
      return next(new NotfoundError("Тодорхойлолт олдсонгүй."));
    }
    filters.reference = reference._id;
    if (!beautifulPlaceCount) {
      const countDoc = await BeautifulPlace.countDocuments({ reference: reference._id, deletedAt: null, isAppScreen: true });
      if (countDoc > 0) {
        beautifulPlaceCount === `${countDoc}`;
      }
    }
  }
  if (query && query !== "") {
    filters.$or = [
      { name: { $regex: new RegExp(query, "i") } },
      { description: { $regex: new RegExp(query, "i") } }
    ];
  }

  if (type) {
    filters.type = type;
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const sliceCount = beautifulPlaceCount ? Number(beautifulPlaceCount) : 10;

  const aggregateData = await BeautifulPlace.aggregate([
    { $match: filters },
    {
      $lookup: {
        from: "references",
        localField: "reference",
        foreignField: "_id",
        as: "reference"
      }
    },
    { $unwind: "$reference" },
    {
      $match: {
        "reference.type": { $regex: "APP", $options: "i" }
      }
    },
    {
      $sort: { "reference.sort": 1, sort: 1 }
    },
    {
      $lookup: {
        from: "images",
        localField: "mainImage",
        foreignField: "_id",
        as: "mainImage"
      }
    },
    { $unwind: "$mainImage" },
    {
      $group: {
        _id: "$reference._id",
        name: { $first: "$reference.name" },
        description: { $first: "$reference.description" },
        referenceSort: { $first: "$reference.sort" },
        beautifulPlaces: { $push: "$$ROOT" }
      }
    },
    { $sort: { referenceSort: 1 } },
    {
      $facet: {
        metadata: [{ $count: "total" }],
        data: [
          ...(sliceCount
            ? [
              {
                $project: {
                  _id: 1,
                  name: 1,
                  description: 1,
                  mainImage: 1,
                  beautifulPlaces: { $slice: ["$beautifulPlaces", sliceCount] }
                }
              }
            ]
            : []),
          { $skip: (pageNum - 1) * limitNum },
          { $limit: limitNum }
        ]
      }
    },
    {
      $project: {
        count: { $ifNull: [{ $arrayElemAt: ["$metadata.total", 0] }, 0] },
        rows: "$data"
      }
    }
  ]);

  const result = aggregateData[0] || { count: 0, rows: [] };

  res.status(200).json(result);
});

export const appBeautifulPlaceList: IApi = {
  uri: "/app/beautiful-places",
  method: "GET",
  query: {
    query: "string | null",
    type: "string | null",
    reference: "string | null",
    beautifulPlaceCount: "string | null",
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