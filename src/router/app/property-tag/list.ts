import { NextFunction, Router } from "express";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { PropertyTag } from "../../../model/PropertyTag";
import { validate } from "../../../middlewares/validate.middleware";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  page : Joi.number().required(),
  limit: Joi.number().required()
});

type IQuery = {
  query?: string | null | "";
  page: string;
  limit: string;
}

export const propertyTagListRouter = Router().get("/", validate(schema), appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    page,
    limit
  } = req.query as IQuery;

  const filters: QueryOptions = {
    deletedAt: null
  };

  if ( query && query !== "" ) {
    filters.$or = [{
      name: {
        $regex: new RegExp(query, "i")
      }
    }];
  }

  const count = await PropertyTag.countDocuments(filters);
  const rows = await PropertyTag.find(filters)
    .sort({
      sort: 1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));


  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const appPropertyTagList: IApi = {
  uri: "/app/property-tags",
  method: "GET",
  query: {
    query: "string | null",
    page: "number",
    limit: "number"
  },
  response: {
    count: "number",
    rows: "ITag[]"
  },
  description: "App user property tag list api",
  validations: ["Check user (not required)"]
}