import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError } from "../../../utils/error-handlers";
import { IProperty, Property } from "../../../model/Property";
import { IMerchant, Merchant } from "../../../model/Merchant";
import { IApi } from "../../pub/documentation/get-apis";
import { IVideo, Video } from "../../../model/Video";
import { IImage, Image } from "../../../model/Image";
import Joi from "joi";
import { Info } from "../../../model/Info";
import { InfoCategory } from "../../../model/InfoCategory";
import { url } from "@ffmpeg-installer/ffmpeg";
import { Banner, IBanner } from "../../../model/Banner";

const schema = Joi.object({
  infoCategory: Joi.string().required(),
  property: Joi.string().optional().allow(null, ""),
  merchant: Joi.string().optional().allow(null, ""),
  title: Joi.string().optional(),
  sort: Joi.number().required(),
  url: Joi.string().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
  images: Joi.array().items(Joi.string()).optional(),
  mainImage: Joi.string().optional().allow(null, ""),
  mainVideo: Joi.string().optional().allow(null, ""),
  videos: Joi.array().items(Joi.string()).optional(),
  nearByCommercial: Joi.array().items(Joi.string()).optional(),
  banners: Joi.array().items(Joi.string()).optional(),
});

type IBody = {
  infoCategory: string,
  property: string,
  title: string,
  merchant: string,
  description: string,
  sort: number,
  url: string,
  images: string[],
  mainImage: string,
  mainVideo: string,
  videos: string[],
  nearByCommercial: string[],
  banners: string[],
}

export const infoCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    infoCategory: infoCategoryId,
    property: propertyId,
    title,
    merchant: merchantId,
    description,
    sort,
    url,
    images: rawImages,
    mainImage: mainImageId,
    mainVideo: mainVideoId,
    videos: rawVideos,
    nearByCommercial: rawNearByCommercial,
    banners: rawBanners,
  }: IBody = req.body;

  const infoCategory = await InfoCategory.findById(infoCategoryId)
  if (!infoCategory) {
    return next(new NotfoundError("Олдсонгүй."));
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
    if (!merchant) {
      return next(new NotfoundError("Гэр олдсонгүй."));
    }
  }
  let images: IImage[] = [];
  if (rawImages && rawImages.length > 0) {
    images = await Image.find({ _id: { $in: rawImages } });
    if (images.length !== rawImages.length) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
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

  let nearByCommercial: IMerchant[] = [];
  if (rawNearByCommercial && rawNearByCommercial.length) {
    nearByCommercial = await Merchant.find({ _id: { $in: rawNearByCommercial } });
    if (nearByCommercial.length !== rawNearByCommercial.length) {
      return next(new NotfoundError("Ойрхон худалдаа олдсонгүй."));
    }
  }

  let banners: IBanner[] = [];
  if (rawBanners && rawBanners.length) {
    banners = await Banner.find({ _id: { $in: rawBanners } });
    if (banners.length !== rawBanners.length) {
      return next(new NotfoundError("Баннер олдсонгүй."));
    }
  }
  const info = await Info.create({
    infoCategory,
    property,
    merchant,
    title,
    description,
    sort,
    url,
    images,
    nearByCommercial,
    mainImage,
    mainVideo,
    videos,
    banners
  });
  res.status(200).json(info);
})

export const apiInfoCreate: IApi = {
  uri: "/api/infos",
  method: "POST",
  body: {
    property: "string",
    merchant: "string",
    title: "string",
    description: "string",
    sort: "number",
    url: "string",
    images: "string[]",
    mainImage: "string",
    mainVideo: "string",
    videos: "string[]",
  },
  response: "IFeature",
  description: "Admin feature create api",
  validations: ["Check admin", "Check image id", "Check main image id", "Check main video id", "Check videos id"]
}