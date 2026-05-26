import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { Property } from "../../../model/Property";
import { NotfoundError } from "../../../utils/error-handlers";
import { ERRORS } from "../../../constant";
import Joi from "joi";
import { User } from "../../../model/User";
import { PropertyTag } from "../../../model/PropertyTag";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Merchant } from "../../../model/Merchant";

const schema = Joi.object({
  query          : Joi.string().optional().allow(null, ""),
  merchant       : Joi.string().optional().allow(null),
  statuses       : Joi.array().items(Joi.string().optional().allow(null)).optional().allow(null),
  tag            : Joi.string().optional().allow(null),
  isActive       : Joi.string().optional().allow(null),
  isAdminActive  : Joi.string().optional().allow(null),
  page           : Joi.string().required(),
  limit          : Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  merchant?: string | null;
  statuses?: string[];
  tag?: string | null;
  isActive?: string | null;
  isAdminActive?: string | null;
  page: string;
  limit: string;
}

export const propertyListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    merchant: merchantId,
    statuses,
    tag: tagId,
    isActive,
    isAdminActive,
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
    }, {
      description: {
        $regex: new RegExp(query, "i")
      }
    }];
  }

  if (merchantId) {
    const merchant = await Merchant.findOne({
      _id : merchantId,
    });

    if (!merchant) {
      return next(new NotfoundError("Мерчант олдсонгүй."));
    }

    filters.merchant = merchant;
  }

  if (statuses) {
    filters.status = {
      $in: statuses
    };
  }

  if (tagId) {
    const tag = await PropertyTag.findById(tagId);

    if (!tag) {
      return next(new NotfoundError(ERRORS.TAG_NOT_FOUND));
    }

    filters.tags = {
      $in: [tag]
    };
  }

  if (isActive) {
    if (isActive.toLowerCase() === "true") {
      filters.isActive = true;
    } else if (isActive.toLowerCase() === "false") {
      filters.isActive = false;
    }
  }

  if (isAdminActive) {
    if (isAdminActive.toLowerCase() === "true") {
      filters.isAdminActive = true;
    } else if (isAdminActive.toLowerCase() === "false") {
      filters.isAdminActive = false;
    }
  }

  const count = await Property.countDocuments(filters);

  const rows = await Property.find(filters)
    .sort({
      _id        : -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path    : "merchant",
      model   : "Merchant",
    }, {
      path : "images",
      model: "Image"
    }, {
      path : "mainImage",
      model: "Image"
    }, {
      path : "tags",
      model: "PropertyTag"
    }])
    .lean();

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const apiPropertyList: IApi = {
  uri: "/api/properties",
  method: "GET",
  query: {
    query          : "string | null",
    merchant       : "string | null",
    statuses       : "string[] | null",
    tag            : "string | null",
    isActive       : "string | null",
    isAdminActive  :"string | null",
    page           : "number",
    limit          : "number",
  },
  response: {
    count: "number",
    rows: "IProperty[]"
  },
  description: "Admin property list api",
  validations: ["Check admin"]
}