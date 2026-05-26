import { NextFunction, Router } from "express";
import { erp, Request, Response } from "../../../middlewares/erp";
import { validate } from "../../../middlewares/validate.middleware";
import { resolveImageById, resolveImagesByIds, resolveVideoById, resolveVideosByIds } from "../../../utils/erp-media";
import { NotfoundError } from "../../../utils/error-handlers";
import { Merchant } from "../../../model/Merchant";
import { Product } from "../../../model/Product";
import { IImage } from "../../../model/Image";
import { IVideo } from "../../../model/Video";
import { ObjectId } from "../../../helpers";
import Joi from "joi";

const schema = Joi.object({
  _id: Joi.string().max(45).required(),
  title: Joi.string().optional().allow(null, ""),
  sort: Joi.number().required(),
  merchant: Joi.string().max(45).required(),
  price: Joi.number().optional().allow(null, ""),
  isCompromise: Joi.boolean().optional().allow(null),
  url: Joi.string().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
  images: Joi.array().items(Joi.string()).optional(),
  mainImage: Joi.string().optional().allow(null, ""),
  mainVideo: Joi.string().optional().allow(null, ""),
  videos: Joi.array().items(Joi.string()).optional(),
});

type IBody = {
  _id: string;
  title?: string;
  description?: string;
  merchant: string;
  sort: number;
  url?: string;
  price?: number;
  isCompromise?: boolean;
  images?: string[];
  mainImage?: string;
  mainVideo?: string;
  videos?: string[];
};

export const productChangedRouter = Router().post("/changed", validate(schema), erp, async (req: Request, res: Response, next: NextFunction) => {
  const {
    _id,
    title,
    description,
    merchant,
    sort,
    price,
    isCompromise,
    url,
    images: rawImages,
    mainImage: mainImageId,
    mainVideo: mainVideoId,
    videos: rawVideos,
  }: IBody = req.body;

  let product = await Product.findById(_id);

  let images: IImage[] = [];
  if (rawImages && rawImages.length > 0) {
    images = await resolveImagesByIds(rawImages);
    if (images.length !== rawImages.length) {
      return next(new NotfoundError("Зарим зураг олдсонгүй."));
    }
  }

  const merchantDoc = await Merchant.findById(merchant);
  if (!merchantDoc) {
    return next(new NotfoundError("Харилцагч байгууллага олдсонгүй."));
  }

  let mainImage: IImage | null = null;
  if (mainImageId) {
    mainImage = await resolveImageById(mainImageId);
    if (!mainImage) {
      return next(new NotfoundError("Нүүр зураг олдсонгүй."));
    }
  }

  let mainVideo: IVideo | null = null;
  if (mainVideoId) {
    mainVideo = await resolveVideoById(mainVideoId);
    if (!mainVideo) {
      return next(new NotfoundError("Үндсэн бичлэг олдсонгүй."));
    }
  }

  let videos: IVideo[] = [];
  if (rawVideos && rawVideos.length > 0) {
    videos = await resolveVideosByIds(rawVideos);
    if (videos.length !== rawVideos.length) {
      return next(new NotfoundError("Зарим бичлэг олдсонгүй."));
    }
  }

  if (product) {
    await product.set({
      price,
      isCompromise,
      merchant: merchantDoc,
      title,
      description,
      sort,
      url,
      images,
      mainImage,
      mainVideo,
      videos,
      updatedBy: req.admin,
    }).save();
  } else {
    product = await Product.create({
      _id: ObjectId(_id),
      merchant: merchantDoc,
      price,
      isCompromise,
      title,
      description,
      createdType: "ERP",
      sort,
      url,
      images,
      mainImage,
      mainVideo,
      videos,
    });
  }

  res.status(200).json(product);
});
