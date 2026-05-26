import { NextFunction, Router } from "express";
import { BeautifulPlace, IBeautifulPlace } from "../../../model/BeautifulPlace";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError } from "../../../utils/error-handlers";
import { IProperty, Property } from "../../../model/Property";
import { IMerchant, Merchant } from "../../../model/Merchant";
import { IApi } from "../../pub/documentation/get-apis";
import { IImage, Image } from "../../../model/Image";
import { IVideo, Video } from "../../../model/Video";
import { Feature } from "../../../model/Feature";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  beautifulPlace: Joi.string().optional().allow(null, ""),
  property: Joi.string().optional().allow(null, ""),
  title: Joi.string().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
  url: Joi.string().optional().allow(null, ""),
  images: Joi.array().items(Joi.string().optional().allow(null, "")).optional(),
  mainImage: Joi.string().optional().allow(null, ""),
  mainVideo: Joi.string().optional().allow(null, ""),
  merchant: Joi.string().optional(),
  type: Joi.string().optional().allow(null, ""),
  videos: Joi.array().items(Joi.string().optional().allow(null, "")).optional(),
  sort: Joi.number().required(),
  isTrainingHall: Joi.boolean().optional().allow(null),
  latitude: Joi.number().required().min(-90).max(90),
  longitude: Joi.number().required().min(-180).max(180),
});

type IBody = {
  beautifulPlace?: string,
  property: string,
  title: string,
  description: string,
  images: string[],
  url: string,
  merchant: string,
  type: string,
  mainImage?: string,
  mainVideo?: string,
  videos: string[],
  sort: number,
  isTrainingHall: boolean,
  longitude: number,
  latitude: number,
}

export const featureUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    beautifulPlace: beautifulPlaceId,
    property: propertyId,
    title,
    description,
    url,
    merchant: merchantId,
    type,
    images: rawImages,
    mainImage: mainImageId,
    mainVideo: mainVideoId,
    videos: rawVideos,
    sort,
    isTrainingHall,
    longitude,
    latitude,
  }: IBody = req.body;

  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  let feature = await Feature.findOne(filters);

  if (!feature) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  let merchant: IMerchant | null = null;
  if (merchantId && merchantId !== "" && merchantId !== undefined) {
    merchant = await Merchant.findById(merchantId);
    if (!merchant) {
      return next(new NotfoundError("Мерчант олдсонгүй."));
    }
  }

  let beautifulPlace: IBeautifulPlace | null = null;
  if (beautifulPlaceId && beautifulPlaceId !== "" && beautifulPlaceId !== undefined) {
    beautifulPlace = await BeautifulPlace.findById(beautifulPlaceId);
    if (!beautifulPlace) {
      return next(new NotfoundError("Баннер олдсонгүй."));
    }
  }

  let property: IProperty | null = null;
  if (propertyId && propertyId !== "" && propertyId !== undefined) {
    property = await Property.findById(property);
    if (!property) {
      return next(new NotfoundError("Property олдсонгүй."));
    }
  }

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
  if (mainImageId && mainImageId !== "" && mainImageId !== undefined) {
    mainImage = await Image.findById(mainImageId);
    if (!mainImage) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }

  let mainVideo: IVideo | null = null;
  if (mainVideoId && mainVideoId !== "" && mainVideoId !== undefined) {
    mainVideo = await Video.findById(mainVideoId);
    if (!mainVideo) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }

  let videos: IVideo[] = [];
  if (rawVideos && rawVideos.length > 0) {
    videos = await Video.find({ _id: { $in: rawVideos } });
    if (videos.length !== rawVideos.length) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }

  feature = await feature.set({
    merchant,
    type,
    beautifulPlace: beautifulPlace,
    property: property,
    title: title,
    description: description,
    image: images,
    sort: sort,
    url: url,
    images: images,
    mainImage: mainImage,
    mainVideo: mainVideo,
    videos: videos,
    updatedBy: req.admin,
    isTrainingHall,
    location: {
      coordinates: [longitude || 0, latitude || 0],
      type: "Point"
    },
    latitude: latitude || 0,
    longitude: longitude || 0,

  }).save();

  res.status(200).json(feature);
})

export const apiFeatureUpdate: IApi = {
  uri: "/api/features/:id",
  method: "PUT",
  body: {
    beautifulPlace: "string",
    property: "string",
    title: "string",
    description: "string",
    images: "string[]",
    url: "string",
    mainImage: "string",
    mainVideo: "string",
    videos: "string[]",
    sort: "number",
    isTrainingHall: "boolean",
    latitude: "number min: -90, max: 90",
    longitude: "number min: -180, max: 180",
  },
  response: "IFeature",
  description: "Admin feature update api",
  validations: ["Check admin", "Check image id", "Check main image id", "Check main video id", "Check videos id", "Check beautifulPlace"]
}