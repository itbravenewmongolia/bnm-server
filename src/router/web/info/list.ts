import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Info } from "../../../model/Info";
import { InfoCategory } from "../../../model/InfoCategory";
import { Merchant } from "../../../model/Merchant";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  infoCategory: Joi.string().optional().allow(null, ""),
  merchant: Joi.string().optional().allow(null, ""),
  page: Joi.string().required(),
  limit: Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  infoCategory?: string | null | "";
  merchant: string;
  page: string;
  limit: string;
}

export const infoListRouter = Router().get("/", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    infoCategory,
    merchant: merchantId,
    page,
    limit
  } = req.query as unknown as IQuery;

  const filters: QueryOptions = {
    deletedAt: null
  };

  if (query && query !== "") {
    filters.$or = [{
      title: {
        $regex: new RegExp(query, "i")
      }
    }, {
      description: {
        $regex: new RegExp(query, "i")
      }
    }];
  }
  if (merchantId && merchantId !== "" && merchantId !== null) {
    const merchant = await Merchant.findById(merchantId);
    if (!merchant) {
      return next(new NotfoundError("Мерчант олдсонгүй."));
    }
    filters.merchant = merchant._id
  }

  if (infoCategory) {
    const filterInfoCategory = await InfoCategory.findById(infoCategory);
    if (!filterInfoCategory) {
      return next(new NotfoundError("Info category not found."));
    }
    filters.infoCategory = filterInfoCategory._id;
  }

  const count = await Info.countDocuments(filters);
  const rows = await Info.find(filters)
    .sort({
      sort: 1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path: "property",
      model: "Property",
    }, {
      path: "images",
      model: "Image",
    }, {
      path: "mainImage",
      model: "Image",
    }, {
      path: "mainVideo",
      model: "Video",
    }, {
      path: "videos",
      model: "Video",
    }, {
      model: "InfoCategory",
      path: "infoCategory"
    }, {
      path: "nearByCommercial",
      model: "Merchant",
      populate: {
        path: "profile",
        model: "Image"
      }
    }, {
      path: "banners",
      model: "Banner",
      populate: {
        path: "mainImage",
        model: "Image"
      }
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

export const webInfoList: IApi = {
  uri: "/web/infos",
  method: "GET",
  query: {
    query: "string | null",
    infoCategory: "string | null",
    merchant: "string | null",
    page: "number",
    limit: "number",
  },
  response: {
    count: "number",
    rows: "IFeature[]"
  },
  description: "Admin feature list api",
  validations: ["Check website user", "Check info"]
}