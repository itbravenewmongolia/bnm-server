import Joi from "joi";
import { QueryOptions } from "mongoose";
import { Request, Response } from "../../../middlewares/user-auth";
import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import { IInfoCategory, InfoCategory } from "../../../model/InfoCategory";
import { ObjectId } from "../../../helpers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  parent: Joi.string().optional().allow(null, ""),
  page: Joi.number().integer().min(1).required(),
  limit: Joi.number().integer().min(1).required()
});

type IFilter = {
  query: string;
  parent: string | null;
  page: number;
  limit: number;
}

export const infoCategoryListRouter = Router().get("/", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    parent: parentId,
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

  const parents: IInfoCategory[] = [];

  if (parentId && parentId !== "" && parentId !== undefined) {
    const parent = await InfoCategory.findOne({ _id: ObjectId(parentId) })
      .populate([{
        path: "image",
        model: "Image"
      },
      {
        path: "images",
        model: "Image"
      },
      {
        path: "parent",
        model: "InfoCategory"
      }]);

    if (parent) {
      filters.parent = parent._id;

      parents.push(parent);
      if (parent.parent) {
        parents.push(parent.parent as IInfoCategory);
      }
    }
  }

  const count = await InfoCategory.countDocuments(filters);
  const rows = await InfoCategory.find(filters)
    .populate([{
      path: "image",
      model: "Image"
    },
    {
      path: "images",
      model: "Image"
    }
    ])
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({
      sort: 1
    });

  res.json({
    rows: rows,
    count: count,
    parents: parents
  });
});

export const webInfoCategoryList: IApi = {
  uri: "/web/info-categories",
  method: "GET",
  response: "IInfoCategory[]",
  description: "Info category list api",
  validations: ["Check admin"]
};

//  "start": "npm run clean && npm run build-tsc && node -r dotenv/config dist/index.js",
// "start": "npm run clean && npm run build-tsc && node dist/index.js",