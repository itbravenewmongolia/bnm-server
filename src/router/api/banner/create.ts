import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Banner } from "../../../model/Banner";
import { Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { BANNER_TYPES } from "../../../constant";

const schema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().optional().allow(null, ""),
  sort: Joi.number().required(),
  mainImage: Joi.string().required(),
  url: Joi.string().optional().allow(null, ""),
  images: Joi.array().items(Joi.string()).optional(),
  imagePosition: Joi.string().optional(),
  isHomeScreen: Joi.boolean().required(),
  isAppScreen: Joi.boolean().required(),
  isActive: Joi.boolean().required(),
  type: Joi.string().valid(...Object.values(BANNER_TYPES)).required(),
});

type IBody = {
  name: string,
  description?: string,
  sort: number,
  url: string,
  mainImage: string,
  isHomeScreen: boolean,
  isAppScreen: boolean,
  isActive: boolean,
  type: string,
}

export const bannerCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    description,
    sort,
    url,
    mainImage: imageId,
    isHomeScreen,
    isAppScreen,
    isActive,
    type,
  }: IBody = req.body;

  let image = await Image.findById(imageId);
  if (!image) {
    return next(new NotfoundError("Зураг олдсонгүй."));
  }

  const banner = await Banner.create({
    name,
    description,
    mainImage: image,
    url,
    sort,
    isHomeScreen,
    isAppScreen,
    isActive,
    type,
  });
  res.status(200).json(banner);
})

export const apiBannerCreate: IApi = {
  uri: "/api/banners",
  method: "POST",
  body: {
    name: "string",
    description: "string",
    sort: "number",
    url: "string",
    mainImage: "string",
    isHomeScreen: "boolean",
    isAppScreen: "boolean",
    isActive: "boolean",
    type: "string",
  },
  response: "IBanner",
  description: "Admin banner create api",
  validations: ["Check admin", "Check image id", "Check isHomeScreen", "Check isAppScreen"]
}