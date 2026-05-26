import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { InfoCategory } from "../../../model/InfoCategory";
import { IApi } from "../../pub/documentation/get-apis";
import { appAuth } from "../../../middlewares/user-auth";
import { Info } from "../../../model/Info";
import { NotfoundError } from "../../../utils/error-handlers";

export const infoCategoryGetRouter = Router().get("/:id", appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const infoCategory = await InfoCategory.findOne({ deletedAt: null, _id: id });

  if (!infoCategory) {
    return next(new NotfoundError("Таны оруулсан мэдээлэл олдсонгүй."));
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
    },
    {
      model: "Property",
      path : "property"
    },
    {
      model: "Merchant",
      path : "merchant"
    }
  ])
  res.json({...infoCategory, infos: infos});
});

export const appInfoCategoryGet: IApi = {
  uri: "/api/info-categories/:id",
  method: "GET",
  response: "IInfoCategory",
  description: "Info category get api",
  validations: ["Check admin", "Check info category id"]
};
