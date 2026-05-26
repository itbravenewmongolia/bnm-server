import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Banner } from "../../../model/Banner";
import { Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { BANNER_TYPES } from "../../../constant";

const schema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().required(),
  mainImage: Joi.string().required(),
  url: Joi.string().optional().allow(null, ""),
  sort: Joi.number().required(),
  isHomeScreen: Joi.boolean().required(),
  isAppScreen: Joi.boolean().required(),
  isActive: Joi.boolean().required(),
  type: Joi.string().valid(...Object.values(BANNER_TYPES)).required(),
});

type IBody = {
  name: string,
  description: string,
  mainImage: string,
  url: string,
  sort: number,
  isHomeScreen: boolean,
  isAppScreen: boolean,
  isActive: boolean,
  type: string,
}

export const bannerUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    description,
    mainImage: imageId,
    url,
    sort,
    isHomeScreen,
    isAppScreen,
    isActive,
    type,
  }: IBody = req.body;

  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  let banner = await Banner.findOne(filters);

  if (!banner) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  let image = await Image.findById(imageId);
  if (!image) {
    return next(new NotfoundError("Зураг олдсонгүй."));
  }

  banner = await banner.set({
    name: name,
    description: description,
    mainImage: image,
    url: url,
    sort: sort,
    isHomeScreen: isHomeScreen,
    isAppScreen: isAppScreen,
    type: type,
    isActive,
    updatedBy: req.admin
  }).save();

  res.status(200).json(banner);
})

export const apiBannerUpdate: IApi = {
  uri: "/api/banners/:id",
  method: "PUT",
  body: {
    name: "string",
    description: "string",
    image: "string",
    sort: "number",
    isHomeScreen: "boolean",
    isAppScreen: "boolean",
    type: "string",
  },
  response: "IBanner",
  description: "Admin banner update api",
  validations: ["Check admin", "Check image id", "Check isHomeScreen", "Check isAppScreen", "Check type"]
}