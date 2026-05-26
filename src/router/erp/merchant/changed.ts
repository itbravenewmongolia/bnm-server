import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import { erp, Request, Response } from "../../../middlewares/erp";
import { NotfoundError } from "../../../utils/error-handlers";
import { IImage } from "../../../model/Image";
import { IVideo } from "../../../model/Video";
import { Merchant } from "../../../model/Merchant";
import { ObjectId } from "../../../helpers";
import { resolveImageById, resolveImagesByIds, resolveVideosByIds } from "../../../utils/erp-media";
import Joi from "joi";

const schema = Joi.object({
  _id: Joi.string().max(45).required().messages({
    "string.base": "_id нь текст байх ёстой",
    "string.max": "_id нь хамгийн ихдээ 45 тэмдэгт байх ёстой",
    "any.required": "_id оруулах шаардлагатай",
  }),
  name: Joi.string().required().messages({
    "string.base": "Нэр нь текст байх ёстой",
    "string.empty": "Нэр нь байж болохгүй",
    "any.required": "Заавал нэр оруулах шаардлагатай",
  }),
  description: Joi.string().optional().allow(null, "").messages({
    "string.base": "Тайлбар нь текст байх ёстой",
  }),
  address: Joi.string().required().messages({
    "string.base": "Хаяг нь текст байх ёстой",
    "string.empty": "Хаяг хоосон байж болохгүй",
    "any.required": "Хаяг оруулах шаардлагатай",
  }),
  image3d: Joi.string().optional().allow(null).messages({
    "string.base": "3D зураг нь текст байх ёстой",
  }),
  latitude: Joi.number().required().min(-90).max(90).messages({
    "number.base": "Өргөрөг нь тоо байх ёстой",
    "number.min": "Өргөрөг нь -90-ээс их байх ёстой",
    "number.max": "Өргөрөг нь 90-ээс бага байх ёстой",
    "any.required": "Өргөрөг оруулах шаардлагатай",
  }),
  longitude: Joi.number().required().min(-180).max(180).messages({
    "number.base": "Уртраг нь тоо байх ёстой",
    "number.min": "Уртраг нь -180-ээс их байх ёстой",
    "number.max": "Уртраг нь 180-ээс бага байх ёстой",
    "any.required": "Уртраг оруулах шаардлагатай",
  }),
  videos: Joi.array().items(Joi.string()).optional().messages({
    "array.base": "Видео нь массив байх ёстой",
    "string.base": "Видео бүр текст байх ёстой",
  }),
  // sort: Joi.number().required().messages({
  //   "number.base": "Дараалал нь тоо байх ёстой",
  //   "any.required": "Дараалал оруулах шаардлагатай",
  // }),
  facebookLink: Joi.string().optional().allow(null, "").messages({
    "string.base": "Facebook холбоос нь текст байх ёстой",
  }),
  email: Joi.string().optional().allow(null, "").messages({
    "string.base": "И-мэйл нь текст байх ёстой",
  }),
  mainImage: Joi.string().required().messages({
    "string.base": "Үндсэн зураг нь текст байх ёстой",
    "string.empty": "Үндсэн зураг хоосон байж болохгүй",
    "any.required": "Үндсэн зураг оруулах шаардлагатай",
  }),
  coverImage: Joi.string().optional().allow(null, "").messages({
    "string.base": "Ковер зураг нь текст байх ёстой",
  }),
  phone: Joi.string().required().messages({
    "string.base": "Утасны дугаар нь текст байх ёстой",
    "string.empty": "Утасны дугаар нь хоосон байж болохгүй",
    "any.required": "Утасны дугаар оруулах шаардлагатай",
  }),
  socialLink: Joi.string().optional().allow(null, "").messages({
    "string.base": "Сошиал холбоос нь текст байх ёстой",
  }),
  phoneSecond: Joi.string().optional().allow(null, "").messages({
    "string.base": "Хоёрдогч утасны дугаар нь текст байх ёстой",
  }),
  profile: Joi.string().required().messages({
    "string.base": "Профайл нь текст байх ёстой",
    "string.empty": "Профайл нь хоосон байж болохгүй",
    "any.required": "Профайл оруулах шаардлагатай",
  }),
  profileType: Joi.string().required().messages({
    "string.base": "Профайлын төрөл нь текст байх ёстой",
    "string.empty": "Профайлын төрөл нь хоосон байж болохгүй",
    "any.required": "Профайлын төрөл оруулах шаардлагатай",
  }),
  images: Joi.array().items(Joi.string()).optional().messages({
    "array.base": "Зургууд нь массив байх ёстой",
    "string.base": "Зураг бүр текст байх ёстой",
  }),
  startDate: Joi.date().optional().allow(null).messages({
    "date.base": "Эхлэх огноо нь огноо байх ёстой",
  }),
  endDate: Joi.date().optional().allow(null).messages({
    "date.base": "Дуусах огноо нь огноо байх ёстой",
  }),
  merchantType: Joi.string().optional().allow(null, ""),
  paymentEnabled: Joi.boolean().optional().default(false),
  paymentExpiryDate: Joi.date().optional().allow(null),
  paymentPlan: Joi.string().optional().allow(null, ""),
  cancellationPolicy: Joi.object({
    rules: Joi.array().items(
      Joi.object({
        days: Joi.number().min(0).required(),
        percent: Joi.number().min(0).max(100).required(),
      })
    ).min(1).required(),
  }).optional().allow(null),
});

type IBody = {
  _id: string,
  name: string,
  description?: string,
  address: string,
  image3d: string,
  longitude: number,
  latitude: number,
  videos: string[],
  socialLink: string,
  // sort: number,
  facebookLink: string,
  email: string,
  phone: string,
  phoneSecond: string,
  profile: string,
  profileType: string,
  mainImage: string,
  coverImage?: string,
  images: string[],
  endDate?: Date,
  startDate?: Date,
  merchantType?: string | null,
  paymentEnabled?: boolean,
  paymentExpiryDate?: Date | null,
  paymentPlan?: string | null,
  cancellationPolicy?: { rules: { days: number; percent: number }[] } | null,
}

export const merchantCreateRouter = Router().post("/changed", validate(schema), erp, async (req: Request, res: Response, next: NextFunction) => {
  const {
    _id,
    name,
    description,
    address,
    image3d: raw3dImage,
    longitude,
    latitude,
    videos: rawVideos,
    // sort,
    phone,
    email,
    facebookLink,
    socialLink,
    phoneSecond,
    profile: profileId,
    profileType,
    coverImage: coverImageId,
    mainImage: mainImageId,
    images: rawImages,
    startDate,
    endDate,
    merchantType,
    paymentEnabled,
    paymentExpiryDate,
    paymentPlan,
    cancellationPolicy,
  }: IBody = req.body;

  let merchant = await Merchant.findById(_id);

  const mainImage = await resolveImageById(mainImageId);
  if (!mainImage) {
    return next(new NotfoundError("Зураг олдсонгүй."));
  }

  const profile = await resolveImageById(profileId);
  if (!profile) {
    return next(new NotfoundError("Профайл зураг олдсонгүй."));
  }

  let images: IImage[] = [];
  if (rawImages && rawImages.length > 0) {
    images = await resolveImagesByIds(rawImages);
    if (images.length !== rawImages.length) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }

  let image3d: IImage | null = null;
  if (raw3dImage) {
    image3d = await resolveImageById(raw3dImage)
    if (!image3d) {
      return next(new NotfoundError("Үндсэн төрлийн лавлагаа олдсонгүй"))
    }
  }

  let videos: IVideo[] = [];
  if (rawVideos && rawVideos.length > 0) {
    videos = await resolveVideosByIds(rawVideos);
    if (videos.length !== rawVideos.length) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }

  // const sortCheck = await Merchant.findOne({
  //   sort: sort,
  //   deletedAt: null,
  // });

  // if (sortCheck) {
  //   return next(new NotfoundError("Дугаарлалт давхардаж байна!."));
  // }

  const lastSortedMerchant = await Merchant.findOne({ deletedAt: null }).sort({ sort: -1 });
  let coverImage: IImage | null = null;
  if (coverImageId) {
    coverImage = await resolveImageById(coverImageId)
    if (!coverImage) {
      return next(new NotfoundError("Үндсэн төрлийн лавлагаа олдсонгүй"))
    }
  }

  if (merchant) {
    await merchant.set({
      name,
      description,
      address,
      facebookLink,
      location: {
        coordinates: [longitude || 0, latitude || 0],
        type: "Point"
      },
      image3d: image3d,
      latitude: latitude,
      longitude: longitude,
      email,
      socialLink,
      phone,
      phoneSecond,
      coverImage: coverImage,
      profile: profile,
      profileType,
      mainImage,
      createdType: "TENGER",
      images,
      videos,
      startDate,
      endDate,
      ...(merchantType !== undefined ? { merchantType } : {}),
      ...(paymentEnabled !== undefined ? { paymentEnabled } : {}),
      ...(paymentExpiryDate !== undefined ? { paymentExpiryDate } : {}),
      ...(paymentPlan !== undefined ? { paymentPlan } : {}),
      ...(cancellationPolicy !== undefined ? { cancellationPolicy } : {}),
    }).save();
  } else {
    await Merchant.create({
      _id: ObjectId(_id),
      name,
      description,
      address,
      facebookLink,
      location: {
        coordinates: [longitude, latitude],
        type: "Point"
      },
      image3d: image3d,
      latitude: latitude || 0,
      longitude: longitude || 0,
      sort: lastSortedMerchant ? lastSortedMerchant.sort + 1 : 1,
      email,
      socialLink,
      phone,
      phoneSecond,
      coverImage: coverImage,
      profile: profile,
      profileType,
      mainImage,
      createdType: "TENGER",
      images,
      videos,
      startDate,
      endDate,
      merchantType: merchantType ?? null,
      paymentEnabled: paymentEnabled ?? false,
      paymentExpiryDate: paymentExpiryDate ?? null,
      paymentPlan: paymentPlan ?? "free",
      cancellationPolicy: cancellationPolicy ?? null,
    });
  }

  res.status(200).json({
    success: true
  });
})
