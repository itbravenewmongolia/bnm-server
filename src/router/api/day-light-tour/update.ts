import { NextFunction, Router } from "express";
import Joi from "joi";
import { ObjectId } from "../../../helpers";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IImage, Image } from "../../../model/Image";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Tour } from "../../../model/Tour";
import { TOURS_TYPES } from "../../../constant/TOURS_TYPES";

const schema = Joi.object({
  name: Joi.string().max(100).required(),
  duration: Joi.string().required(),
  location: Joi.string().required(),
  mainImage: Joi.string().required(),
  isActive: Joi.boolean().required(),
  packages: Joi.array().items(Joi.string().optional().allow(null, "")).optional().allow(null),
  videoLink: Joi.string().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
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
    )
    .optional(),
});

type IBody = {
  name: String;
  duration: String;
  location: String;
  mainImage: String;
  isActive: boolean;
  packages: String[];
  videoLink: String;
  description: String;
  highlights?: {
    title: String;
    description: String;
    type: String;
    images: String[];
  }[];
};

export const tourUpdateRouter = Router().put("/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const {
    name,
    mainImage: iid,
    duration,
    location,
    packages,
    videoLink,
    description,
    isActive,
    highlights
  } = req.body as IBody;

  let tour = await Tour.findOne({ deletedAt: null, type: TOURS_TYPES.DAYLIGHT_DISCOVERIES.code, _id: ObjectId(id) });
  if (!tour) {
    return next(new ValidationError("Ангилал олдсонгүй."));
  }

  let image: IImage | null = null;
  if (iid) {
    image = await Image.findById(iid);
    if (!image) {
      return next(new NotfoundError("Зураг олдсонгүй!."));
    }
  }
  const tourPackageIds = Array.isArray(packages)
    ? packages.filter((id): id is string => id != null && id !== "").map((id) => ObjectId(id))
    : [];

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

  tour = await tour.set({
    name,
    mainImage: image,
    duration,
    location,
    isActive,
    description,
    videoLink,
    packages: tourPackageIds,
    highlights: (highlights ?? []).map((h) => ({
      title: h.title,
      description: h.description,
      type: h.type,
      image: h.images?.[0] ?? null,
      images: (h.images ?? []).filter((id): id is string => id != null && id !== ""),
    })),
    type: TOURS_TYPES.DAYLIGHT_DISCOVERIES.code,
  }).save();

  res.json(tour);
});

export const apiTourUpdate: IApi = {
  uri: "/api/day-light-tour/:id",
  method: "PUT",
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
  description: "day-light tour update api",
  validations: ["Check admin", "check id"]
};
