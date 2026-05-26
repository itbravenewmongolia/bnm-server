import { NextFunction, Router } from "express";
import { erp, Request, Response } from "../../../middlewares/erp";
import { validate } from "../../../middlewares/validate.middleware";
import { resolveImageById, resolveImagesByIds, resolveVideoById, resolveVideosByIds } from "../../../utils/erp-media";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { Merchant } from "../../../model/Merchant";
import { IImage } from "../../../model/Image";
import { IVideo } from "../../../model/Video";
import { Food } from "../../../model/Food";
import { ObjectId } from "../../../helpers";
import Joi from "joi";

const schema = Joi.object({
  _id: Joi.string().max(45).required().messages({
    "string.base": "_id нь текст байх ёстой",
    "string.max": "_id нь хамгийн ихдээ 45 тэмдэгт байх ёстой",
    "any.required": "_id оруулах шаардлагатай",
  }),
  title: Joi.string().optional().allow(null, "").messages({
    "string.base": "Гарчиг нь текст байх ёстой",
  }),
  sort: Joi.number().required().messages({
    "number.base": "Дараалал нь тоо байх ёстой",
    "any.required": "Дараалал оруулах шаардлагатай",
  }),
  merchant: Joi.string().max(45).required().messages({
    "string.base": "Мерчант нь текст байх ёстой",
    "string.max": "Мерчант нь хамгийн ихдээ 45 тэмдэгт байх ёстой",
    "string.empty": "Мерчант нь хоосон байж болохгүй",
    "any.required": "Мерчант оруулах шаардлагатай",
  }),
  price: Joi.number().optional().allow(null, "").messages({
    "number.base": "Үнэ нь тоо байх ёстой",
  }),
  isCompromise: Joi.boolean().optional().allow(null, "").messages({
    "boolean.base": "Тохиролцооны утга нь boolean байх ёстой",
  }),
  url: Joi.string().optional().allow(null, "").messages({
    "string.base": "URL нь текст байх ёстой",
  }),
  description: Joi.string().optional().allow(null, "").messages({
    "string.base": "Тайлбар нь текст байх ёстой",
  }),
  images: Joi.array().items(Joi.string().messages({
    "string.base": "Зураг бүр текст байх ёстой",
  })).optional().messages({
    "array.base": "Зургууд нь массив байх ёстой",
  }),
  mainImage: Joi.string().optional().allow(null, "").messages({
    "string.base": "Үндсэн зураг нь текст байх ёстой",
  }),
  mainVideo: Joi.string().optional().allow(null, "").messages({
    "string.base": "Үндсэн видео нь текст байх ёстой",
  }),
  videos: Joi.array().items(Joi.string().messages({
    "string.base": "Видео бүр текст байх ёстой",
  })).optional().messages({
    "array.base": "Видеонууд нь массив байх ёстой",
  }),
});

type IBody = {
  _id: string,
  title?: string,
  description?: string,
  merchant: string,
  sort: number,
  url?: string,
  price?: number,
  isCompromise?: boolean,
  images?: string[],
  mainImage?: string,
  mainVideo?: string,
  videos?: string[],
}

export const foodChangedRouter = Router().post("/changed", validate(schema), erp, async (req: Request, res: Response, next: NextFunction) => {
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

  let food = await Food.findById(_id);

  let images: IImage[] = [];
  if (rawImages && rawImages.length > 0) {
    images = await resolveImagesByIds(rawImages);
    if (images.length !== rawImages.length) {
      return next(new NotfoundError("Зарим зураг олдсонгүй.!"));
    }
  }

  const merchantId = await Merchant.findById(merchant);
  if (!merchantId) {
    return next(new NotfoundError("Харилцагч байгууллага олдсонгүй.!"));
  }

  let mainImage: IImage | null = null;
  if (mainImageId) {
    mainImage = await resolveImageById(mainImageId);
    if (!mainImage) {
      return next(new NotfoundError("Нүүр зураг олдсонгүй.!"));
    }
  }

  let mainVideo: IVideo | null = null;
  if (mainVideoId) {
    mainVideo = await resolveVideoById(mainVideoId);
    if (!mainVideo) {
      return next(new NotfoundError("Үндсэн бичлэг олдсонгүй.!"));
    }
  }

  let videos: IVideo[] = [];
  if (rawVideos && rawVideos.length > 0) {
    videos = await resolveVideosByIds(rawVideos);
    if (videos.length !== rawVideos.length) {
      return next(new NotfoundError("Зарим бичлэг олдсонгүй.!"));
    }
  }

  const sortedFoods = await Food.findOne({
    sort: sort,
    merchant: merchantId._id,
    deletedAt: null
  });
  if (sortedFoods) {
    return next(new ValidationError("Дараалал давхардаж байна.!"));
  }

  if (food) {
    await food.set({
      price,
      isCompromise,
      merchant: merchantId,
      title,
      description,
      image: images,
      sort,
      url,
      images,
      mainImage,
      mainVideo,
      videos,
      updatedBy: req.admin
    }).save();
  } else {
    food = await Food.create({
      _id: ObjectId(_id),
      merchant: merchantId,
      price,
      isCompromise,
      title,
      description,
      createdType: "TENGER",
      sort,
      url,
      images,
      mainImage,
      mainVideo,
      videos,
    });
  }

  res.status(200).json(food);
});