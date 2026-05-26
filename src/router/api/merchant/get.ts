import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { Merchant } from "../../../model/Merchant";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";
import { Food } from "../../../model/Food";

export const merchantGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const merchant = await Merchant.findOne(filters)
    .populate([{
      path    : "images",
      model   : "Image",
    }, {
      path : "profile",
      model: "Image"
    }, {
      path    : "coverImage",
      model   : "Image",
    }, {
      path : "mainImage",
      model: "Image"
    }, {
      path : "image3d",
      model: "Image"
    }, {
      path    : "beautifulPlace",
      model   : "BeautifulPlace",
    },
    {
      path : "commercialType",
      model: "Reference"
    },
    {
      path : "commercialSubType",
      model: "Reference"
    },  {
    model: "Merchant",
    path : "nearByMerchants",
    populate:{
      model: "Image",
      path : "mainImage"
    }
  }, {
    model: "Merchant",
    path : "relatedMerchants",
    populate:{
      model: "Image",
      path : "mainImage"
    }
  },
  {
    model: "BeautifulPlace",
    path : "nearbyBeautifulPlaces",
    populate:{
      model: "Image",
      path : "mainImage"
    }
  }])
    .lean();

  if (!merchant) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  const features = await Feature.find({
    merchant: merchant,
    deletedAt: null
  }).sort({
    sort: 1
  }).populate([ {
    path    : "property",
    model   : "Property",
  },{
    path    : "merchant",
    model   : "Merchant",
  }, {
    path    : "images",
    model   : "Image",
  }, {
    path    : "mainImage",
    model   : "Image"
  }, {
    model: "BeautifulPlace",
    path : "beautifulPlace"
  }, {
    path    : "mainVideo",
    model   : "Video"
  }, {
    path    : "videos",
    model   : "Video"
  }]);

  res.status(200).json({
    ...merchant,
    features: features,
    foods: [],
    properties: [],
    rooms: [],
  });
})

export const apiMerchantGet: IApi = {
  uri: "/api/merchants/:id",
  method: "GET",
  response: {
    merchant: "IMerchant",
    beautifulPlace: "IBeautifulPlace",
    features: "IFeature[]",
    foods: "IFood[]",
    properties: "IProperty[]"
  },
  description: "Admin merchant get api",
  validations: ["Check admin", "Check merchant"]
}