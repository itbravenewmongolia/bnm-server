import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";

export const featureGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const feature = await Feature.findOne(filters)
    .populate([{
      path : "images",
      model: "Image",
    }, {
      path : "mainImage",
      model: "Image"
    }, {
      path : "beautifulPlace",
      model: "BeautifulPlace",
    }, {
      path : "banner",
      model: "Banner",
    }, {
      path : "merchant",
      model: "Merchant"
    }])
    .lean();

  if (!feature) {
    return next(new NotfoundError("Таны оруулсан мэдээлэл олдсонгүй."));
  }


  res.status(200).json(feature);
})

export const apiFeatureGet: IApi = {
  uri: "/api/features/:id",
  method: "GET",
  response: "IFeature",
  description: "Admin feature get api",
  validations: ["Check admin", "Check feature"]
}