import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Info } from "../../../model/Info";

export const infoGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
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
      model: "Merchant"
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
      path: "banners",
      model: "Banner"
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

export const apiInfoGet: IApi = {
  uri: "/api/infos/:id",
  method: "GET",
  response: "IInfo",
  description: "Admin info get api",
  validations: ["Check admin", "Check info"]
}