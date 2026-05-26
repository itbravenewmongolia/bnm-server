import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { QueryOptions } from "mongoose";
import { Merchant } from "../../../model/Merchant";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";
import { Food } from "../../../model/Food";
import { Property } from "../../../model/Property";

export const merchantGetRouter = Router().get("/:id", appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null,
    isActive: true
  };

  const merchant = await Merchant.findOne(filters)
    .populate([{
      path: "images",
      model: "Image",
    }, {
      path: "coverImage",
      model: "Image",
    }, {
      path: "mainImage",
      model: "Image"
    }, {
      path: "image3d",
      model: "Image"
    }, {
      path: "beautifulPlace",
      model: "BeautifulPlace",
    }, {
      path: "commercialType",
      model: "Reference"
    }, {
      path: "commercialSubType",
      model: "Reference",
    }, {
      model: "Merchant",
      path: "nearByMerchants",
      populate: {
        model: "Image",
        path: "mainImage"
      }
    },
    {
      model: "BeautifulPlace",
      path: "nearbyBeautifulPlaces",
      populate: {
        model: "Image",
        path: "mainImage"
      }
    }])
    .lean();

  if (!merchant) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  const features = await Feature.find({
    merchant: merchant._id,
    deletedAt: null
  }).sort({
    sort: 1
  }).populate([{
    path: "property",
    model: "Property",
  }, {
    path: "images",
    model: "Image",
  }, {
    path: "mainImage",
    model: "Image"
  }, {
    path: "mainVideo",
    model: "Video"
  }, {
    path: "videos",
    model: "Video"
  }, {
    model: "Merchant",
    path: "merchant"
  }]);

  const foods = await Food.find({
    merchant: merchant._id,
    deletedAt: null
  }).sort({
    sort: 1
  }).populate([{
    path: "images",
    model: "Image",
  }, {
    path: "mainImage",
    model: "Image"
  }, {
    path: "mainVideo",
    model: "Video"
  }, {
    path: "videos",
    model: "Video"
  }]);

  const properties = await Property.find({
    merchant: merchant._id,
    deletedAt: null
  }).sort({
    sort: 1
  }).populate([{
    path: "images",
    model: "Image",
  }, {
    path: "mainImage",
    model: "Image"
  }, {
    path: "propertyVersion",
    model: "PropertyVersion"
  }, {
    path: "tags",
    model: "PropertyTag"
  }]);

  res.status(200).json({
    ...merchant,
    features: features,
    foods: foods,
    properties: properties,
    rooms: [],
  });
})

export const appMerchantGet: IApi = {
  uri: "/app/merchants/:id",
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