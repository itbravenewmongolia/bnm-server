import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import { IPropertyTag, PropertyTag } from "../../../model/PropertyTag";
import { PROPERTY_STATUS } from "../../../constant/PROPERTY_STATUS";
import { erp, Request, Response } from "../../../middlewares/erp";
import { PropertyVersion } from "../../../model/PropertyVersion";
import { NotfoundError } from "../../../utils/error-handlers";
import { Property } from "../../../model/Property";
import { Merchant } from "../../../model/Merchant";
import { ObjectId } from "../../../helpers";
import { resolveImageById, resolveImagesByIds } from "../../../utils/erp-media";
import Joi from "joi";

const schema = Joi.object({
  _id: Joi.string().max(45).required().messages({
    "string.base": "_id нь текст байх ёстой",
    "string.max": "_id нь хамгийн ихдээ 45 тэмдэгт байх ёстой",
    "any.required": "_id оруулах шаардлагатай",
  }),
  merchant: Joi.string().required().messages({
    "string.base": "Мерчант нь текст байх ёстой",
    "string.empty": "Мерчант нь хоосон байж болохгүй",
    "any.required": "Мерчант оруулах шаардлагатай",
  }),
  name: Joi.string().required().messages({
    "string.base": "Нэр нь текст байх ёстой",
    "string.empty": "Нэр нь хоосон байж болохгүй",
    "any.required": "Нэр оруулах шаардлагатай",
  }),
  description: Joi.string().optional().allow(null, "").messages({
    "string.base": "Тайлбар нь текст байх ёстой",
    "any.required": "Тайлбар оруулах шаардлагатай",
  }),
  images: Joi.array().items(Joi.string().required().messages({
    "string.base": "Зураг бүр текст байх ёстой",
    "any.required": "Зураг оруулах шаардлагатай",
  })).required().messages({
    "array.base": "Зургууд нь массив байх ёстой",
    "any.required": "Зургууд оруулах шаардлагатай",
  }),
  mainImage: Joi.string().optional().allow(null).messages({
    "string.base": "Үндсэн зураг нь текст байх ёстой",
  }),
  longitude: Joi.number().required().min(-180).max(180).messages({
    "number.base": "Уртраг нь тоо байх ёстой",
    "number.min": "Уртраг нь -180-ээс их байх ёстой",
    "number.max": "Уртраг нь 180-ээс бага байх ёстой",
    "any.required": "Уртраг оруулах шаардлагатай",
  }),
  latitude: Joi.number().required().min(-90).max(90).messages({
    "number.base": "Өргөрөг нь тоо байх ёстой",
    "number.min": "Өргөрөг нь -90-ээс их байх ёстой",
    "number.max": "Өргөрөг нь 90-ээс бага байх ёстой",
    "any.required": "Өргөрөг оруулах шаардлагатай",
  }),
  address: Joi.string().required().messages({
    "string.base": "Хаяг нь текст байх ёстой",
    "string.empty": "Хаяг нь хоосон байж болохгүй",
    "any.required": "Хаяг оруулах шаардлагатай",
  }),
  bedsCount: Joi.number().required().messages({
    "number.base": "Ортны тоо нь тоо байх ёстой",
    "any.required": "Ортны тоо оруулах шаардлагатай",
  }),
  price: Joi.number().required().min(0).messages({
    "number.base": "Үнэ нь тоо байх ёстой",
    "number.min": "Үнэ нь 0-ээс их байх ёстой",
    "any.required": "Үнэ оруулах шаардлагатай",
  }),
  maxPersonCount: Joi.number().required().min(1).messages({
    "number.base": "Хүний дээд тоо нь тоо байх ёстой",
    "number.min": "Хүний дээд тоо нь 1-ээс их байх ёстой",
    "any.required": "Хүний дээд тоо оруулах шаардлагатай",
  }),
  checkInTime: Joi.string().required().messages({
    "string.base": "Орох цаг нь текст байх ёстой",
    "string.empty": "Орох цаг нь хоосон байж болохгүй",
    "any.required": "Орох цаг оруулах шаардлагатай",
  }),
  checkOutTime: Joi.string().required().messages({
    "string.base": "Гарах цаг нь текст байх ёстой",
    "string.empty": "Гарах цаг нь хоосон байж болохгүй",
    "any.required": "Гарах цаг оруулах шаардлагатай",
  }),
  tags: Joi.array().items(Joi.string().optional().allow(null).messages({
    "string.base": "Таг бүр текст байх ёстой",
  })).optional().allow(null).messages({
    "array.base": "Тагууд нь массив байх ёстой",
  }),
  ratePlan: Joi.object({
    basePrice: Joi.number().min(0).required(),
    specialPrices: Joi.array().items(Joi.object({
      startDate: Joi.date().required(),
      endDate: Joi.date().required(),
      applicableDays: Joi.array().items(Joi.number().min(0).max(6)).optional(),
      perBedPrice: Joi.number().min(0).required(),
      priority: Joi.number().default(1),
    })).optional().default([]),
  }).optional().allow(null),
  cancellationPolicy: Joi.object({
    rules: Joi.array().items(Joi.object({
      days: Joi.number().required(),
      percent: Joi.number().required(),
    })).required(),
  }).optional().allow(null),
});

type IBody = {
  _id: string,
  merchant: string,
  name: string,
  description: string,
  images: string[],
  mainImage?: string | null,
  longitude: number,
  latitude: number,
  address: string,
  bedsCount: number,
  price: number,
  maxPersonCount: number,
  checkInTime: string,
  checkOutTime: string,
  tags?: string[],
  ratePlan?: {
    basePrice: number;
    specialPrices: {
      startDate: Date;
      endDate: Date;
      applicableDays?: number[];
      perBedPrice: number;
      priority?: number;
    }[];
  } | null,
  cancellationPolicy?: {
    rules: { days: number; percent: number }[];
  } | null,
}

export const propertyChangedRouter = Router().post("/changed", validate(schema), erp, async (req: Request, res: Response, next: NextFunction) => {
  const {
    _id,
    merchant: merchantId,
    name,
    description,
    images: imageIds,
    mainImage: mainImageId,
    longitude,
    latitude,
    address,
    bedsCount,
    price,
    maxPersonCount,
    checkInTime,
    checkOutTime,
    tags: tagIds,
    ratePlan,
    cancellationPolicy,
  }: IBody = req.body;

  let property = await Property.findById(_id);

  const merchant = await Merchant.findOne({
    _id: merchantId,
    deletedAt: null,
    isActive: true,
    isAdminActive: true,
  });

  if (!merchant) {
    return next(new NotfoundError("ÐœÐµÑ€Ñ‡Ð°Ð½Ñ‚ Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹."));
  }

  const images = await resolveImagesByIds(imageIds);

  if (imageIds.length !== images.length) {
    return next(new NotfoundError("Ð—ÑƒÑ€Ð°Ð³ Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹."));
  }

  let mainImage = null;

  if (mainImageId) {
    mainImage = await resolveImageById(mainImageId);

    if (!mainImage) {
      return next(new NotfoundError("Ð—ÑƒÑ€Ð°Ð³ Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹."));
    }
  }

  if (!mainImage) {
    mainImage = images[0];
  }

  // let tags: IPropertyTag[] = [];

  // if (tagIds && tagIds.length) {
  //   tags = await PropertyTag.find({
  //     _id: {
  //       $in: tagIds
  //     }
  //   });

  //   if (tagIds.length !== tags.length) {
  //     return next(new NotfoundError("Ð¢Ð°Ð³ Ð¾Ð»Ð´ÑÐ¾Ð½Ð³Ò¯Ð¹."));
  //   }
  // }

  const propertyVersionId = ObjectId();

  console.log("[property/changed] Received ratePlan:", JSON.stringify(req.body.ratePlan, null, 2));
  console.log("[property/changed] Received price:", req.body.price);

  if (property) {
    property = await property.set({
      merchant,
      name,
      description,
      images,
      mainImage,
      longitude,
      latitude,
      location: {
        type: "Point",
        coordinates: [longitude, latitude]
      },
      address,
      bedsCount,
      price,
      maxPersonCount,
      checkInTime,
      checkOutTime,
      propertyVersion: propertyVersionId,
      // tags,
      ...(req.body.ratePlan !== undefined ? { ratePlan: ratePlan ?? null } : {}),
      ...(req.body.cancellationPolicy !== undefined ? { cancellationPolicy: cancellationPolicy ?? null } : {}),
      updatedBy: req.admin
    }).save();
  } else {
    property = await new Property({
      _id: ObjectId(_id),
      merchant,
      name,
      description,
      images,
      mainImage,
      longitude,
      latitude,
      location: {
        type: "Point",
        coordinates: [longitude, latitude]
      },
      createdType: "TENGER",
      address,
      bedsCount,
      price,
      maxPersonCount,
      checkInTime,
      checkOutTime,
      status: PROPERTY_STATUS.CONFIRMED.code,
      isAdminActive: true,
      isActive: true,
      propertyVersion: propertyVersionId,
      // tags,
      ratePlan: ratePlan ?? null,
      cancellationPolicy: cancellationPolicy ?? null,
      createdBy: req.admin
    }).save();
  }

  await new PropertyVersion({
    ...property.toJSON(),
    _id: propertyVersionId,
    property
  }).save();

  console.log("[property/changed] Saved ratePlan:", JSON.stringify(property.ratePlan, null, 2));

  res.status(200).json(property);
});
