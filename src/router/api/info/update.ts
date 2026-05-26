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
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { Info } from "../../../model/Info";
import { InfoCategory } from "../../../model/InfoCategory";
import { Banner, IBanner } from "../../../model/Banner";

const schema = Joi.object({
  infoCategory: Joi.string().required(),
  property: Joi.string().optional().allow(null, ""),
  title: Joi.string().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
  url: Joi.string().optional().allow(null, ""),
  images: Joi.array().items(Joi.string().optional().allow(null, "")).optional(),
  mainImage: Joi.string().optional().allow(null, ""),
  mainVideo: Joi.string().optional().allow(null, ""),
  merchant: Joi.string().optional(),
  videos: Joi.array().items(Joi.string().optional().allow(null, "")).optional(),
  nearByCommercial: Joi.array().items(Joi.string().optional().allow(null, "")).optional(),
  banners: Joi.array().items(Joi.string().optional().allow(null, "")).optional(),
  sort: Joi.number().required(),
});

type IBody = {
  infoCategory: string,
  property: string,
  title: string,
  description: string,
  images: string[],
  url: string,
  merchant: string,
  mainImage?: string,
  mainVideo?: string,
  videos: string[],
  nearByCommercial: string[],
  banners: string[],
  sort: number,
}

export const infoUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    infoCategory: infoCategoryId,
    property: propertyId,
    title,
    description,
    url,
    merchant: merchantId,
    images: rawImages,
    mainImage: mainImageId,
    mainVideo: mainVideoId,
    videos: rawVideos,
    nearByCommercial: rawNearByCommercial,
    banners: rawBanners,
    sort,
  }: IBody = req.body;

  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  let info = await Info.findOne(filters);

  if (!info) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }
  const infoCategory = await InfoCategory.findById(infoCategoryId)
  if (!infoCategory) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  let merchant: IMerchant | null = null;
  if (merchantId && merchantId !== "" && merchantId !== undefined) {
    merchant = await Merchant.findById(merchantId);
    if (!merchant) {
      return next(new NotfoundError("Мерчант олдсонгүй."));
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
    images = await Image.find({ _id: { $in: rawImages } });
    if (images.length !== rawImages.length) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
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

  let nearByCommercial: IMerchant[] = [];
  if (rawNearByCommercial && rawNearByCommercial.length > 0) {
    nearByCommercial = await Merchant.find({ _id: { $in: rawNearByCommercial } });
    if (nearByCommercial.length !== rawNearByCommercial.length) {
      return next(new NotfoundError("Ойрхон худалдаа олдсонгүй."));
    }
  }
  let banners: IBanner[] = [];
  if (rawBanners && rawBanners.length > 0) {
    banners = await Banner.find({ _id: { $in: rawBanners } });
    if (banners.length !== rawBanners.length) {
      return next(new NotfoundError("Баннер олдсонгүй."));
    }
  }
  info = await info.set({
    infoCategory,
    merchant,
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
    nearByCommercial: nearByCommercial,
    banners: banners,
    updatedBy: req.admin,
  }).save();

  res.status(200).json(info);
})

export const apiInfoUpdate: IApi = {
  uri: "/api/infos/:id",
  method: "PUT",
  body: {
    infoCategory: "string",
    property: "string",
    title: "string",
    description: "string",
    images: "string[]",
    url: "string",
    mainImage: "string",
    mainVideo: "string",
    videos: "string[]",
    nearByCommercial: "string[]",
    sort: "number",
  },
  response: "IInfo",
  description: "Admin info update api",
  validations: ["Check admin", "Check image id", "Check main image id", "Check main video id", "Check videos id"]
}