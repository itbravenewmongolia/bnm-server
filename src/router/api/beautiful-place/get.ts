import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";

export const beautifulPlaceGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  const beautifulPlace = await BeautifulPlace.findOne(filters)
    .populate([{
      path: "images",
      model: "Image",
    }, {
      path: "mainImage",
      model: "Image"
    }, {
      path: "reference",
      model: "Reference",
    }, {
      model: "Merchant",
      path: "nearByMerchants",
      populate: {
        model: "Image",
        path: "mainImage"
      }
    }, {
      model: "BeautifulPlace",
      path: "nearbyBeautifulPlaces",
      populate: {
        model: "Image",
        path: "mainImage"
      }
    }, {
      path: "tours",
      model: "Tour",
    }, {
      path: "oneDayTours",
      model: "Tour",
    }]).lean();

  if (!beautifulPlace) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  const features = await Feature.find({
    beautifulPlace: beautifulPlace,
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
  }]).lean();

  res.status(200).json({
    ...beautifulPlace,
    features: features
  });
})

export const apiBeautifulPlaceGet: IApi = {
  uri: "/api/beautiful-places/:id",
  method: "GET",
  response: {
    beautifulPlace: "IBeautifulPlace",
    features: "IFeature[]"
  },
  description: "Admin beautiful place get api",
  validations: ["Check admin", "Check beautiful place"]
}