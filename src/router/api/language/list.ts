import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Language } from "../../../model/Language";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  page: Joi.string().required(),
  limit: Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  page: string;
  limit: string;
}

export const languageListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    page,
    limit
  } = req.query as IQuery;

  const filters: QueryOptions = {
    deletedAt: null
  };

  if (query && query !== "") {
    filters.$or = [{
      key: {
        $regex: new RegExp(query, "i")
      }
    }, {
      mongolia: {
        $regex: new RegExp(query, "i")
      }
    }, {
      english: {
        $regex: new RegExp(query, "i")
      }
    }, {
      korea: {
        $regex: new RegExp(query, "i")
      }
    }, {
      germany: {
        $regex: new RegExp(query, "i")
      }
    }, {
      france: {
        $regex: new RegExp(query, "i")
      }
    }, {
      japanese: {
        $regex: new RegExp(query, "i")
      }
    }, {
      chinese: {
        $regex: new RegExp(query, "i")
      }
    }, {
      russia: {
        $regex: new RegExp(query, "i")
      }
    }, {
      italy: {
        $regex: new RegExp(query, "i")
      }
    }, {
      spain: {
        $regex: new RegExp(query, "i")
      }
    }, {
      arabic: {
        $regex: new RegExp(query, "i")
      }
    }];
  }
  const count = await Language.countDocuments(filters);
  const rows = await Language.find(filters)
    .sort({
      sort: 1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .lean();

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const apiLanguageList: IApi = {
  uri: "/api/language",
  method: "GET",
  query: {
    query: "string | null",
    page: "number",
    limit: "number",
  },
  response: {
    count: "number",
    rows: "ILanguage[]"
  },
  description: "Admin languague list api",
  validations: ["Check admin"]
}