import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Merchant } from "../../../model/Merchant";
import { BeautifulPlace, IBeautifulPlace } from "../../../model/BeautifulPlace";
import { NotfoundError } from "../../../utils/error-handlers";
import { Commercial, ICommercial } from "../../../model/Commercial";
import { ERRORS } from "../../../constant";
import { IReference, Reference } from "../../../model/Reference";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  beautifulPlace: Joi.string().optional().allow(null, ""),
  commercial: Joi.string().optional().allow(null, ""),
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

export const merchantListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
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
    deletedAt: null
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
      return next(new NotfoundError("Төрөл олдсонгүй."));
    }
    filters.commercialType = commercialType._id
  }

  if (subRefId) {
    commercialSubType = await Reference.findById(subRefId)
    if (!commercialSubType) {
      return next(new NotfoundError("Төрөл олдсонгүй."));
    }
    filters.commercialSubType = commercialSubType._id
  }
  const count = await Merchant.countDocuments(filters);

  const rows = await Merchant.find(filters)
    .sort({
      sort: 1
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
      model: "Image",
      path: "mainImage"
    }, {
      model: "BeautifulPlace",
      path: "beautifulPlace"
    }, {
      path: "createdBy",
      model: "Admin",
    }, {
      path: "updatedBy",
      model: "Admin",
    }, {
      path: "profile",
      model: "Image"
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
});

export const apiMerchantList: IApi = {
  uri: "/api/merchants",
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