import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { BeautifulPlace, IBeautifulPlace } from "../../../model/BeautifulPlace";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Merchant } from "../../../model/Merchant";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { Commercial, ICommercial } from "../../../model/Commercial";
import { IReference, Reference } from "../../../model/Reference";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  beautifulPlace: Joi.string().optional().allow(null, ""),
  commercial: Joi.string().optional().allow(null),
  commercialType: Joi.string().optional().allow(null),
  commercialSubType: Joi.string().optional().allow(null),
  page: Joi.string().required(),
  limit: Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  beautifulPlace?: string | null | "";
  commercial?: string | null;
  commercialType?: string | null;
  commercialSubType?: string | null;
  page: string;
  limit: string;
}

export const merchantListRouter = Router().get("/", appAuth(false), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    beautifulPlace: beautifulPlaceId,
    commercial: commercialId,
    commercialType: refId,
    commercialSubType: subRefId,
    page,
    limit
  } = req.query as IQuery;

  const filters: QueryOptions = {
    deletedAt: null,
    isActive: true,
    isAdminActive: true,
  };

  let beautifulPlace: IBeautifulPlace | null = null;
  if (beautifulPlaceId) {
    beautifulPlace = await BeautifulPlace.findById(beautifulPlaceId);
    if (!beautifulPlace) {
      return next(new NotfoundError("Гэр олдсонгүй."));
    }
    filters.beautifulPlace = beautifulPlace._id;
  }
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
  let commercial: ICommercial | null = null;
  if (commercialId) {
    commercial = await Commercial.findById(commercialId);
    if (!commercial) {
      return next(new NotfoundError("олдсонгүй."));
    }
    filters.commercial = commercial._id
  }

  let commercialType: IReference | null = null;
  let commercialSubType: IReference | null = null;

  if (refId) {
    commercialType = await Reference.findById(refId)
    if (!commercialType) {
      return next(new NotfoundError("Ангилал олдсонгүй."));
    }
    filters.commercialType = commercialType._id
  }

  if (subRefId) {
    commercialSubType = await Reference.findById(subRefId)
    if (!commercialSubType) {
      return next(new NotfoundError("Ангилал олдсонгүй."));
    }
    filters.commercialSubType = commercialSubType._id
  }
  const count = await Merchant.countDocuments(filters);

  const rows = await Merchant.find(filters)
    .sort({
      _id: -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path: "images",
      model: "Image",
    }, {
      path: "image3d",
      model: "Image"
    }, {
      path: "coverImage",
      model: "Image",
    }, {
      path: "createdBy",
      model: "Admin",
    }, {
      model: "Image",
      path: "profile"
    }, {
      model: "Image",
      path: "mainImage"
    }, {
      path: "commercialType",
      model: "Reference"
    }, {
      path: "commercialSubType",
      model: "Reference"
    }])
    .lean();

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const appMerchantList: IApi = {
  uri: "/app/merchants",
  method: "GET",
  query: {
    query: "string | null",
    beautifulPlace: "string | null",
    page: "number",
    limit: "number",
  },
  response: {
    count: "number",
    rows: "IMerchant[]"
  },
  description: "Admin merchant list api",
  validations: ["Check admin", "Check beautiful place"]
}