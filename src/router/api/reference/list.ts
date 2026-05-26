import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IReference, Reference } from "../../../model/Reference";
import { REFERENCE_TYPE } from "../../../constant/REFERENCE_TYPE";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  parent: Joi.string().optional().allow(null, ""),
  type: Joi.string().optional().valid(...Object.values(REFERENCE_TYPE)).allow(null, ""),
  page: Joi.number().required(),
  limit: Joi.number().required(),
});

type IQuery = {
  query: string;
  parent: string;
  type: string | null;
  page: string;
  limit: string;
};

export const referenceListRouter = Router().get("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    parent,
    type,
    page,
    limit
  } = req.query as IQuery;
  const filters: QueryOptions = {
    parent: null
  };

  if (query && query !== "") {
    filters.$or = [
      {
        type: { $regex: `${query}`, $options: "i" },
      },
      {
        name: { $regex: `${query}`, $options: "i" },
      },
    ];
  }

  if (type && type !== "") {
    filters.type = type;
  }
  let parentReference: IReference | null = null;
  if (parent && parent !== "") {
    parentReference = await Reference.findById(parent);
    if (!parentReference) {
      return next(new NotfoundError("Эцэг сан олдсонгүй."));
    }
    filters.parent = parentReference._id
  }
  const count = await Reference.countDocuments(filters);
  const rows = await Reference.find(filters)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({ sort: 1 })
    .populate([{
      path: "parent",
      model: "Reference",
    }]);

  res.status(200).json({
    rows,
    count,
  });
}
)

export const apiReferenceList: IApi = {
  uri: "/api/references",
  method: "GET",
  description: "Admin reference list api",
  validations: ["Check admin"],
  response: "IReference",
}
