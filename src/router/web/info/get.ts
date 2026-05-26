import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Info } from "../../../model/Info";

export const infoGetRouter = Router().get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  const info = await Info.findOne(filters)
    .populate([{
      path: "images",
      model: "Image",
    }, {
      path: "mainImage",
      model: "Image"
    }, {
      path: "merchant",
      model: "Merchant"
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
      model: "InfoCategory",
      path: "infoCategory"
    }, {
      path: "mainVideo",
      model: "Video",
    }, {
      path: "videos",
      model: "Video",
    }, {
      path: "property",
      model: "Property"
    }])
    .lean();

  if (!info) {
    return next(new NotfoundError("Таны оруулсан мэдээлэл олдсонгүй."));
  }

  res.status(200).json(info);
})

export const webInfoGet: IApi = {
  uri: "/web/infos/:id",
  method: "GET",
  response: "IInfo",
  description: "Admin info get api",
  validations: ["Check admin", "Check info"]
}