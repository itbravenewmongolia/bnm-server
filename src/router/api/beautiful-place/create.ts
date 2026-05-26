import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IImage, Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { BANNER_TYPES, IMAGE_SIZES } from "../../../constant";
import { BeautifulPlace, IBeautifulPlace } from "../../../model/BeautifulPlace";
import { IReference, Reference } from "../../../model/Reference";
import { IMerchant, Merchant } from "../../../model/Merchant";
import { ITour, Tour } from "../../../model/Tour";
import { ObjectId } from "../../../helpers";

const schema = Joi.object({
  name: Joi.string().max(255).required(),
  description: Joi.string().max(500).required(),
  sort: Joi.number().required(),
  mainImage: Joi.string().max(45).required(),
  images: Joi.array().items(Joi.string()).optional(),
  imagePosition: Joi.string()
    .valid(...Object.values(IMAGE_SIZES))
    .optional(),
  isHomeScreen: Joi.boolean().required(),
  isAppScreen: Joi.boolean().required(),
  reference: Joi.string().max(45).optional().allow(null, ""),
  type: Joi.string()
    .valid(...Object.values(BANNER_TYPES))
    .required(),
  nearbyBeautifulPlaces: Joi.array()
    .items(Joi.string().optional().allow(null))
    .optional()
    .allow(null, ""),
  nearByMerchants: Joi.array()
    .items(Joi.string().optional().allow(null))
    .optional()
    .allow(null, ""),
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
  name: string;
  description: string;
  sort: number;
  mainImage: string;
  isHomeScreen: boolean;
  isAppScreen: boolean;
  images?: string[] | [];
  imagePosition?: string | null;
  reference?: string;
  type: string;
  nearbyBeautifulPlaces?: string[];
  nearByMerchants?: string[];
  tours?: {
    tour?: string;
    sort?: number;
  }[];
  oneDayTours?: string[];
};

export const beautifulPlaceCreateRouter = Router().post(
  "/",
  validate(schema),
  auth,
  async (req: Request, res: Response, next: NextFunction) => {
    const {
      name,
      description,
      sort,
      mainImage: imageId,
      images: rawImages,
      imagePosition,
      isHomeScreen,
      isAppScreen,
      reference: referenceId,
      type,
      nearbyBeautifulPlaces,
      nearByMerchants,
      tours,
      oneDayTours,
    }: IBody = req.body;

    let reference: IReference | null = null;
    if (referenceId) {
      reference = await Reference.findById(referenceId);
      if (!reference) {
        return next(new NotfoundError("Лавлах сан олдсонгүй."));
      }
    }

    let image = await Image.findById(imageId);
    if (!image) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }

    let images: IImage[] = [];
    if (rawImages && rawImages.length > 0) {
      images = await Image.find({ _id: { $in: rawImages } });
      if (images.length !== rawImages.length) {
        return next(new NotfoundError("Зураг олдсонгүй."));
      }
    }

    let places: IBeautifulPlace[] | [] = [];
    if (nearbyBeautifulPlaces && nearbyBeautifulPlaces.length) {
      for (const per of nearbyBeautifulPlaces) {
        const beautifulPlace = await BeautifulPlace.findById(per);
        if (beautifulPlace) {
          places = [...places, beautifulPlace];
        }
      }
    }

    let merchants: IMerchant[] | [] = [];
    if (nearByMerchants && nearByMerchants.length) {
      for (const per of nearByMerchants) {
        const merchant = await Merchant.findById(per);
        if (merchant) {
          merchants = [...merchants, merchant];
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

    const beautifulPlace = await BeautifulPlace.create({
      name,
      description,
      mainImage: image,
      images: images,
      imagePosition,
      sort,
      isHomeScreen,
      isAppScreen,
      reference: reference,
      type,
      nearbyBeautifulPlaces: places,
      nearByMerchants: merchants,
      tours: tours,
      oneDayTours: oneDayTourIds,
    });
    res.status(200).json(beautifulPlace);
  }
);

export const apiBeautifulPlaceCreate: IApi = {
  uri: "/api/beautiful-places",
  method: "POST",
  body: {
    name: "string",
    description: "string",
    sort: "number",
    images: "string[]",
    imagePosition: "string",
    isHomeScreen: "boolean",
    isAppScreen: "boolean",
    reference: "string",
    type: "string",
    tour: "string",
    oneDayTour: "string",
  },
  response: "IBeautifulPlace",
  description: "Admin beautiful place create api",
  validations: [
    "Check admin",
    "Check image id",
    "Check isHomeScreen",
    "Check isAppScreen",
  ],
};
