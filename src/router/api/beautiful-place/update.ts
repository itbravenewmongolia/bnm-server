import { NextFunction, Router } from "express";
import { BeautifulPlace, IBeautifulPlace } from "../../../model/BeautifulPlace";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IReference, Reference } from "../../../model/Reference";
import { NotfoundError } from "../../../utils/error-handlers";
import { BANNER_TYPES, IMAGE_SIZES } from "../../../constant";
import { IMerchant, Merchant } from "../../../model/Merchant";
import { IApi } from "../../pub/documentation/get-apis";
import { IImage, Image } from "../../../model/Image";
import { ITour, Tour } from "../../../model/Tour";
import { ObjectId } from "../../../helpers";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().required(),
  mainImage: Joi.string().required(),
  images: Joi.array().items(Joi.string()).optional(),
  sort: Joi.number().required(),
  reference: Joi.string().max(45).optional().allow(null, ""),
  imagePosition: Joi.string().valid(...Object.values(IMAGE_SIZES)).required(),
  isHomeScreen: Joi.boolean().required(),
  isAppScreen: Joi.boolean().required(),
  type: Joi.string().valid(...Object.values(BANNER_TYPES)).required(),
  nearbyBeautifulPlaces: Joi.array().items(Joi.string().optional().allow(null)).optional().allow(null, ""),
  nearByMerchants: Joi.array().items(Joi.string().optional().allow(null)).optional().allow(null, ""),
  tours: Joi.array().items(
    Joi.object({
      tour: Joi.string().optional().allow(null, ""),
      sort: Joi.number().optional().allow(null)
    })
  ).optional().allow(null),
  oneDayTours: Joi.array().items(
    Joi.string().optional().allow(null, ""),
  ).optional().allow(null),
});

type IBody = {
  name: string,
  description: string,
  mainImage: string,
  images?: string[] | [],
  sort: number,
  reference?: string,
  imagePosition: string,
  isHomeScreen: boolean,
  isAppScreen: boolean,
  type: string,
  nearbyBeautifulPlaces?: string[];
  nearByMerchants?: string[];
  tours?: {
    tour?: string;
    sort?: number;
  }[];
  oneDayTours?: string[];
}

export const beautifulPlaceUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    description,
    mainImage: imageId,
    images: rawImages,
    sort,
    reference: referenceId,
    imagePosition,
    isHomeScreen,
    isAppScreen,
    type,
    nearbyBeautifulPlaces,
    nearByMerchants,
    tours,
    oneDayTours,
  }: IBody = req.body;

  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  let beautifulPlace = await BeautifulPlace.findOne(filters);

  if (!beautifulPlace) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  let images: IImage[] = [];
  if (rawImages && rawImages.length > 0) {
    images = await Image.find({ _id: { $in: rawImages } });
    if (images.length !== rawImages.length) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }
  let mainImage = await Image.findById(imageId);
  if (!mainImage) {
    return next(new NotfoundError("Зураг олдсонгүй."));
  }
  let reference: IReference | null = null;
  if (referenceId) {
    reference = await Reference.findById(referenceId);
    if (!reference) {
      return next(new NotfoundError("Лавлах сан олдсонгүй."));
    }
  }
  let places: IBeautifulPlace[] | [] = [];
  if (nearbyBeautifulPlaces && nearbyBeautifulPlaces.length) {
    for (const per of nearbyBeautifulPlaces) {
      const beautifulPlace = await BeautifulPlace.findById(per)
      if (beautifulPlace) {
        places = [...places, beautifulPlace]
      }
    }
  }

  let merchants: IMerchant[] | [] = [];
  if (nearByMerchants && nearByMerchants.length) {
    for (const per of nearByMerchants) {
      const merchant = await Merchant.findById(per)
      if (merchant) {
        merchants = [...merchants, merchant]
      }
    }
  }
  let tourIds: ITour[] | [] = [];
  if (tours?.length) {
    tourIds = await Tour.find({ _id: { $in: tours.map(p => ObjectId(p.tour)) } });
    if (tourIds.length !== tours.length) {
      return next(new NotfoundError("TourIds wrong."));
    }
  }
  let oneDayTourIds: ITour[] | [] = [];
  if (oneDayTours) {
    oneDayTourIds = await Tour.find({ _id: { $in: oneDayTours.map(per => ObjectId(per)) } });
    if (oneDayTourIds.length !== oneDayTours.length) {
      return next(new NotfoundError("TourIds wrong."));
    }
  }

  beautifulPlace = beautifulPlace.set({
    name: name,
    description: description,
    mainImage: mainImage,
    images: images,
    imagePosition: imagePosition,
    sort: sort,
    isHomeScreen: isHomeScreen,
    isAppScreen: isAppScreen,
    type: type,
    reference: reference,
    updatedBy: req.admin,
    nearbyBeautifulPlaces: places,
    nearByMerchants: merchants,
    tours: tours?.length ? tours.map(data => {
      return {
        tour: ObjectId(data.tour),
        sort: data.sort
      }
    }) : [],
    oneDayTours: oneDayTourIds,
  })
  await beautifulPlace.save();

  res.status(200).json(beautifulPlace);
})

export const apiBeautifulPlaceUpdate: IApi = {
  uri: "/api/beautiful-places/:id",
  method: "PUT",
  body: {
    name: "string",
    description: "string",
    mainImage: "string",
    images: "string[]",
    imagePosition: "string",
    sort: "number",
    reference: "string",
    isHomeScreen: "boolean",
    isAppScreen: "boolean",
    type: "string",
    tour: "string",
    oneDayTour: "string",
  },
  response: "IBeautifulPlace",
  description: "Admin beautiful place update api",
  validations: ["Check admin", "Check main image id", "Check images", "Check image position id", "Check isHomeScreen", "Check isAppScreen", "Check type"]
}