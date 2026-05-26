import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { Banner } from "../../../model/Banner";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";

export const bannerGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  const banner = await Banner.findOne(filters)
    .populate([{
      path: "images",
      model: "Image",
    }, {
      path: "mainImage",
      model: "Image"
    }])
    .lean();

  if (!banner) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  const features = await Feature.find({
    banner: banner,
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
  }]);

  res.status(200).json({
    ...banner,
    features: features
  });
})

export const apiBannerGet: IApi = {
  uri: "/api/banners/:id",
  method: "GET",
  response: {
    banner: "IBanner",
    features: "IFeature[]"
  },
  description: "Admin banner get api",
  validations: ["Check admin", "Check banner"]
}