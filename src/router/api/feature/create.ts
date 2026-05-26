import { NextFunction, Router } from "express";
import { BeautifulPlace, IBeautifulPlace } from "../../../model/BeautifulPlace";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError } from "../../../utils/error-handlers";
import { IProperty, Property } from "../../../model/Property";
import { IMerchant, Merchant } from "../../../model/Merchant";
import { IApi } from "../../pub/documentation/get-apis";
import { IVideo, Video } from "../../../model/Video";
import { IImage, Image } from "../../../model/Image";
import { FEATURE_TYPES } from "../../../constant";
import { Feature } from "../../../model/Feature";
import Joi from "joi";

const schema = Joi.object({
  beautifulPlace: Joi.string().optional(),
  property: Joi.string().optional().allow(null, ""),
  type: Joi.string().valid(...Object.values(FEATURE_TYPES)).optional().allow(null, ""),
  merchant: Joi.string().optional().allow(null, ""),
  title: Joi.string().optional(),
  sort: Joi.number().required(),
  url: Joi.string().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
  images: Joi.array().items(Joi.string()).optional(),
  mainImage: Joi.string().optional().allow(null, ""),
  mainVideo: Joi.string().optional().allow(null, ""),
  videos: Joi.array().items(Joi.string()).optional(),
  isTrainingHall: Joi.boolean().optional().allow(null)
});

type IBody = {
  beautifulPlace: string,
  property?: string,
  title: string,
  merchant: string,
  type: string,
  description: string,
  sort: number,
  url: string,
  images: string[],
  mainImage: string,
  mainVideo: string,
  videos: string[],
  isTrainingHall: boolean
}

export const featureCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    beautifulPlace: beautifulPlaceId,
    property: propertyId,
    title,
    merchant: merchantId,
    type,
    description,
    sort,
    url,
    images: rawImages,
    mainImage: mainImageId,
    mainVideo: mainVideoId,
    videos: rawVideos,
    isTrainingHall
  }: IBody = req.body;

  let beautifulPlace: IBeautifulPlace | null = null;
  if (beautifulPlaceId && beautifulPlaceId !== "") {
    beautifulPlace = await BeautifulPlace.findById(beautifulPlaceId);
    if (!beautifulPlace) {
      return next(new NotfoundError("Баннер олдсонгүй."));
    }
  }

  let merchant: IMerchant | null = null;
  if (merchantId && merchantId !== "" && merchantId !== null) {
    merchant = await Merchant.findById(merchantId);
    if (!merchant) {
      return next(new NotfoundError("Мерчант олдсонгүй."));
    }
  }
  let property: IProperty | null = null;
  if (propertyId && propertyId !== "" && propertyId !== null) {
    property = await Property.findById(propertyId);
    if (!property) {
      return next(new NotfoundError("Гэр олдсонгүй."));
    }
  };
  let images: IImage[] = [];

  if (rawImages && rawImages.length > 0) {
    const foundImages = await Image.find({ _id: { $in: rawImages } }).lean();

    if (foundImages.length !== rawImages.length) {
      return next(new NotfoundError("Зарим зураг олдсонгүй."));
    }

    const imageMap = new Map<string, any>(
      foundImages.map((img: any) => [img._id.toString(), img])
    );

    images = rawImages.map(id => imageMap.get(id.toString())!);
  }

  let mainImage: IImage | null = null;
  if (mainImageId && mainImageId !== "") {
    mainImage = await Image.findById(mainImageId);
    if (!mainImage) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }

  let mainVideo: IVideo | null = null;
  if (mainVideoId && mainVideoId !== "") {
    mainVideo = await Video.findById(mainVideoId);
    if (!mainVideo) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }

  let videos: IVideo[] = [];
  if (rawVideos && rawVideos.length) {
    videos = await Video.find({ _id: { $in: rawVideos } });
    if (videos.length !== rawVideos.length) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }

  const feature = await Feature.create({
    merchant,
    type,
    beautifulPlace,
    property,
    title,
    description,
    sort,
    url,
    images,
    mainImage,
    mainVideo,
    videos,
    isTrainingHall
  });
  res.status(200).json(feature);
})

export const apiFeatureCreate: IApi = {
  uri: "/api/features",
  method: "POST",
  body: {
    beautifulPlace: "string",
    property: "string",
    title: "string",
    description: "string",
    sort: "number",
    images: "string[]",
    mainImage: "string",
    mainVideo: "string",
    videos: "string[]",
    isTrainingHall: "boolean"
  },
  response: "IFeature",
  description: "Admin feature create api",
  validations: ["Check admin", "Check image id", "Check main image id", "Check main video id", "Check videos id"]
}