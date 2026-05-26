import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";
import { NotfoundError } from "../../../utils/error-handlers";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { Merchant } from "../../../model/Merchant";
import { Reference } from "../../../model/Reference";

const schema = Joi.object({
  query         : Joi.string().optional().allow(null, ""),
  beautifulPlace: Joi.string().optional().allow(null, ""),
  merchant      : Joi.string().optional().allow(null, ""),
  reference     : Joi.string().optional(),
  type          : Joi.string().optional(),
  isTrainingHall: Joi.string().optional().allow(null),
  page          : Joi.string().required(),
  limit         : Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  beautifulPlace?: string | null | "";
  type: string;
  merchant: string;
  reference: string;
  isTrainingHall?: string | null;
  page: string;
  limit: string;
}

export const featureListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    beautifulPlace,
    merchant: merchantId,
    reference: referenceId,
    type,
    isTrainingHall,
    page,
    limit
  } = req.query as unknown as IQuery;

  const filters: QueryOptions = {
    deletedAt: null
  };

  if ( type && type !== "" ) {
    filters.type = type
  }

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
  if ( merchantId && merchantId !== "" && merchantId !== null) {
    const merchant = await Merchant.findById(merchantId);
    if (!merchant) {
      return next(new NotfoundError("Мерчант олдсонгүй."));
    }
    filters.merchant = merchant._id
  }

  if ( beautifulPlace ) {
    const filterBeautifulPlace = await BeautifulPlace.findById(beautifulPlace);
    if (!filterBeautifulPlace) {
      return next(new NotfoundError("Гэр олдсонгүй."));
    }
    filters.beautifulPlace = filterBeautifulPlace._id;
  }

  if ( referenceId ) {
    const reference = await Reference.findById(referenceId)
    if ( !reference ) {
      return next( new NotfoundError("Лавлах сан олдсонгүй.") )
    }
    const beautifulPlaces = await BeautifulPlace.find({ type: reference.type });
    if ( beautifulPlaces && beautifulPlaces.length ) {
      filters.beautifulPlace = { $in: beautifulPlaces.map( p => p._id )}
    }
  }
  if (isTrainingHall) {
    filters.isTrainingHall = isTrainingHall;
  }

  const count = await Feature.countDocuments(filters);

  const rows = await Feature.find(filters)
    .sort({
      sort: 1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path    : "beautifulPlace",
      model   : "BeautifulPlace",
    }, {
      path    : "property",
      model   : "Property",
    }, {
      path    : "images",
      model   : "Image",
    }, {
      path    : "mainImage",
      model   : "Image",
    }, {
      path    : "mainVideo",
      model   : "Video",
    }, {
      path    : "videos",
      model   : "Video",
    }, {
      path : "createdBy",
      model: "Admin",
    }])
    .lean();

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const apiFeatureList: IApi = {
  uri: "/api/features",
  method: "GET",
  query: {
    query          : "string | null",
    beautifulPlace : "string | null",
    page           : "number",
    limit          : "number",
  },
  response: {
    count: "number",
    rows: "IFeature[]"
  },
  description: "Admin feature list api",
  validations: ["Check admin", "Check beautifulPlace"]
}