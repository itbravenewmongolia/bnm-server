import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError } from "../../../utils/error-handlers";
import { TOURS_TYPES } from "../../../constant/TOURS_TYPES";
import { IApi } from "../../pub/documentation/get-apis";
import { Image } from "../../../model/Image";
import { Tour } from "../../../model/Tour";
import Joi from "joi";
import { ObjectId } from "../../../helpers";

const schema = Joi.object({
  name: Joi.string().max(100).required(),
  duration: Joi.string().required(),
  location: Joi.string().required(),
  priceBasic: Joi.string().required(),
  priceWithGuide: Joi.string().required(),
  priceWithGuideStay: Joi.string().required(),
  priceFullPackage: Joi.string().required(),
  mainImage: Joi.string().required(),
  isActive: Joi.boolean().required(),
  description: Joi.string().optional().allow(null, ""),
  packages: Joi.array().items(Joi.string().optional().allow(null, "")).optional().allow(null),
  videoLink: Joi.string().optional().allow(null, ""),
  highlights: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        type: Joi.string().required(),
        images: Joi.array().items(
          Joi.string().optional().allow(null, "")
        ).optional().allow(null),
      })
    ).optional(),
});

type IBody = {
  name: string;
  duration: string;
  location: string;
  priceBasic: string;
  priceWithGuide: string;
  priceWithGuideStay: string;
  priceFullPackage: string;
  mainImage: string;
  isActive: boolean;
  description: string;
  packages: String[];
  videoLink: String;
  highlights?: {
    title: string;
    description: string;
    type: string;
    images: string[];
  }[];
};

export const tourCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    mainImage,
    duration,
    location,
    priceBasic,
    priceWithGuide,
    priceWithGuideStay,
    priceFullPackage,
    isActive,
    description,
    packages,
    videoLink,
    highlights
  } = req.body as IBody;

  const mainImg = await Image.findById(mainImage);
  if (!mainImg) {
    return next(new NotfoundError("Зураг олдсонгүй!."));
  }

  const highlightImageIds = (highlights ?? [])
    .flatMap((h) => h.images ?? [])
    .filter((id): id is string => id != null && id !== "");
  if (highlightImageIds.length > 0) {
    const uniqueHighlightImageIds = [...new Set(highlightImageIds)];
    const found = await Image.find({ _id: { $in: uniqueHighlightImageIds } }).select("_id");
    if (found.length !== uniqueHighlightImageIds.length) {
      return next(new NotfoundError("Highlight зураг олдсонгүй!."));
    }
  }

  const tourPackageIds = Array.isArray(packages)
    ? packages.filter((id): id is string => id != null && id !== "").map((id) => ObjectId(id))
    : [];

  const tour = await Tour.create({
    name,
    duration,
    location,
    priceBasic,
    priceWithGuide,
    priceWithGuideStay,
    priceFullPackage,
    mainImage: mainImg,
    isActive,
    description,
    packages: tourPackageIds,
    videoLink,
    highlights: (highlights ?? []).map((h) => ({
      title: h.title,
      description: h.description,
      type: h.type,
      image: h.images?.[0] ?? null,
      images: (h.images ?? []).filter((id): id is string => id != null && id !== ""),
    })),
    type: TOURS_TYPES.DAYLIGHT_DISCOVERIES.code,
  });

  res.json(tour);
});

export const apiTourCreate: IApi = {
  uri: "/api/day-light-tour",
  method: "POST",
  body: {
    name: "string",
    duration: "string",
    location: "string",
    price: "string",
    mainImage: "string",
    isActive: "boolean",
    highlights: "{ title: string, description: string, images: string[] }[]",
  },
  response: "ITour",
  description: "Day-light tour create api",
  validations: ["Check admin", "check image id"]
};
