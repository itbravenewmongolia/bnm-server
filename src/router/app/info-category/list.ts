import Joi from "joi";
import { QueryOptions } from "mongoose";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import { IInfoCategory, InfoCategory } from "../../../model/InfoCategory";
import { ObjectId } from "../../../helpers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  filter: Joi.object({
    query : Joi.string().optional().allow(null, ""),
    parent: Joi.string().optional().allow(null, "")
  }).required(),
  offset: Joi.object({
    page : Joi.number().integer().min(1).required(),
    limit: Joi.number().integer().min(1).required()
  }).required()
});

type IFilter = {
  filter: {
    query: string;
    parent: string | null;
  };
  offset: {
    page: number;
    limit: number;
  };
}

export const infoCategoryListRouter = Router().get("/", appAuth(false), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    offset,
    filter
  } = req.query as unknown as IFilter;

  const filters: QueryOptions = { deletedAt: null, parent: null };

  if (filter.query && filter.query !== "") {
    filters.$or = [{
      name: {
        $regex: new RegExp(filter.query, "i")
      }
    }];
  }

  const parents: IInfoCategory[] = [];

  if (filter.parent && filter.parent !== "") {
    filters.parent = filter.parent;

    const parent = await InfoCategory.findOne({ _id: ObjectId(filter.parent) })
      .populate({
        path : "image",
        model: "Image"
      });

    if (parent) {
      parents.push(parent);
      if (parent.parent) {
        parents.push(parent.parent as IInfoCategory);
      }
    }
  }

  const count = await InfoCategory.countDocuments(filters);
  const rows = await InfoCategory.find(filters)
    .populate([{
      path : "image",
      model: "Image"
    }])
    .skip((Number(offset?.page) - 1) * Number(offset?.limit))
    .limit(Number(offset?.limit))
    .sort({
      sort: 1
    });

  res.json({
    rows   : rows,
    count  : count,
    parents: parents
  });
});

export const appInfoCategoryList: IApi = {
  uri: "/api/info-categories",
  method: "GET",
  response: "IInfoCategory[]",
  description: "Info category list api",
  validations: ["Check admin"]
};