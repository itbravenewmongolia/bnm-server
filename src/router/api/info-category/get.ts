import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { InfoCategory } from "../../../model/InfoCategory";
import { IApi } from "../../pub/documentation/get-apis";
import { Info } from "../../../model/Info";
import { NotfoundError } from "../../../utils/error-handlers";

export const infoCategoryGetRouter = Router().get("/:id([0-9a-fA-F]{24})", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const infoCategory = await InfoCategory.findOne({ deletedAt: null, _id: id });

  if (!infoCategory) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  const infos = await Info.find({
    infoCategory: infoCategory?._id,
    deletedAt: null
  }).populate([
    {
      model: "Image",
      path : "image"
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
      model: "Property",
      path : "property"
    }, {
      model: "Merchant",
      path : "merchant"
    }
  ])
  res.json({...infoCategory, infos: infos});
});

export const apiInfoCategoryGet: IApi = {
  uri: "/api/info-categories/:id",
  method: "GET",
  response: "IInfoCategory",
  description: "Info category get api",
  validations: ["Check admin", "Check info category id"]
};
