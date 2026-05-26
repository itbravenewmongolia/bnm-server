import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";

export const featureGetRouter = Router().get("/:id",  appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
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
    }])
    .lean();

  if (!feature) {
    return next(new NotfoundError("Таны оруулсан мэдээлэл олдсонгүй."));
  }


  res.status(200).json(feature);
})

export const appFeatureGet: IApi = {
  uri: "/app/features/:id",
  method: "GET",
  response: "IFeature",
  description: "Admin feature get api",
  validations: ["Check admin", "Check feature"]
}