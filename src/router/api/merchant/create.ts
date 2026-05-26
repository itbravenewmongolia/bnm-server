import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IImage, Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { IMerchant, Merchant } from "../../../model/Merchant";
import { IVideo, Video } from "../../../model/Video";
import { ObjectId } from "../../../helpers";
import { BeautifulPlace, IBeautifulPlace } from "../../../model/BeautifulPlace";
import { Reference, IReference } from "../../../model/Reference";

const schema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().required(),
  address: Joi.string().required(),
  image3d: Joi.string().optional().allow(null),
  latitude: Joi.number().required().min(-90).max(90),
  longitude: Joi.number().required().min(-180).max(180),
  videos: Joi.array().items(Joi.string()).optional(),
  sort: Joi.number().required(),
  facebookLink: Joi.string().optional().allow(null, ""),
  email: Joi.string().optional().allow(null, ""),
  mainImage: Joi.string().required(),
  coverImage: Joi.string().optional().allow(null, ""),
  phone: Joi.string().required(),
  socialLink: Joi.string().optional().allow(null, ""),
  phoneSecond: Joi.string().optional().allow(null, ""),
  profile: Joi.string().required(),
  profileType: Joi.string().required(),
  images: Joi.array().items(Joi.string()).optional(),
  beautifulPlace: Joi.string().optional().allow(null, ""),
  commercial: Joi.string().optional().allow(null, ""),
  isCommercial: Joi.boolean().required(),
  nearbyBeautifulPlaces: Joi.array().items(Joi.string().optional().allow(null)).optional().allow(null, ""),
  nearByMerchants: Joi.array().items(Joi.string().optional().allow(null)).optional().allow(null, ""),
  relatedMerchants: Joi.array().items(Joi.string().optional().allow(null)).optional().allow(null, ""),
  commercialType: Joi.string()
    .when("isCommercial", {
      is: true, then: Joi.required(),
      otherwise: Joi.optional().allow(null, "")
    }),
  commercialSubType: Joi.string().optional().allow(null, ""),
  promotionalVideoUrl: Joi.string().optional().allow(null, ""),
  reviewReelUrl: Joi.string().optional().allow(null, ""),
});
type IBody = {
  name: string,
  description: string,
  address: string,
  image3d: string,
  longitude: number,
  latitude: number,
  videos: string[],
  socialLink: string,
  sort: number,
  facebookLink: string,
  email: string,
  phone: string,
  phoneSecond: string,
  profile: string,
  profileType: string,
  mainImage: string,
  coverImage?: string,
  images: string[],
  beautifulPlace: string,
  isCommercial: boolean,
  commercialType: string,
  commercialSubType?: string,
  nearbyBeautifulPlaces?: string[];
  nearByMerchants?: string[];
  relatedMerchants?: string[];
  promotionalVideoUrl?: string;
  reviewReelUrl?: string;
}

export const merchantCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    description,
    address,
    image3d: raw3dImage,
    longitude,
    latitude,
    videos: rawVideos,
    sort,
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
    beautifulPlace: beautifulPlaceId,
    isCommercial,
    commercialType,
    commercialSubType,
    nearbyBeautifulPlaces,
    nearByMerchants,
    relatedMerchants,
    promotionalVideoUrl,
    reviewReelUrl
  }: IBody = req.body;

  const mainImage = await Image.findById(mainImageId);
  if (!mainImage) {
    return next(new NotfoundError("Зураг олдсонгүй."));
  }
  const profile = await Image.findById(profileId);
  if (!profile) {
    return next(new NotfoundError("Профайл зураг олдсонгүй."));
  }
  let images: IImage[] = [];
  if (rawImages && rawImages.length > 0) {
    images = await Image.find({ _id: { $in: rawImages } });
    if (images.length !== rawImages.length) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }
  let image3d: IImage | null = null;
  if (raw3dImage) {
    image3d = await Image.findById(raw3dImage)
    if (!image3d) {
      return next(new NotfoundError("Үндсэн төрлийн лавлагаа олдсонгүй"))
    }
  }
  let videos: IVideo[] = [];
  if (rawVideos && rawVideos.length > 0) {
    videos = await Video.find({ _id: { $in: rawVideos.map(video => ObjectId(video)) } });
    if (videos.length !== rawVideos.length) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }
  let beautifulPlace: IBeautifulPlace | null = null;
  if (beautifulPlaceId) {
    beautifulPlace = await BeautifulPlace.findById(beautifulPlaceId);
    if (!beautifulPlace) {
      return next(new NotfoundError("Алдаа гарлаа"))
    }
  }

  const sortCheck = await Merchant.findOne({
    sort: sort,
    deletedAt: null,
    isCommercial: isCommercial,
    beautifulPlace: beautifulPlace
  });

  if (sortCheck) {
    return next(new NotfoundError("Дугаарлалт давхардаж байна!."));
  }

  let coverImage: IImage | null = null;
  if (coverImageId) {
    coverImage = await Image.findById(coverImageId)
    if (!coverImage) {
      return next(new NotfoundError("Үндсэн төрлийн лавлагаа олдсонгүй"))
    }
  }

  let mainReferenceL: IReference | null = null;

  let subReferenceL: IReference | null = null;
  if (isCommercial) {
    mainReferenceL = await Reference.findById(commercialType);
    if (!mainReferenceL) {
      return next(new NotfoundError("Үндсэн төрлийн лавлагаа олдсонгүй"))
    }
    if (commercialSubType) {
      subReferenceL = await Reference.findById(commercialSubType);
      if (!subReferenceL) {
        return next(new NotfoundError("Дэд төрлийн лавлагаа олдсонгүй"))
      }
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

  let relatedMerchant: IMerchant[] | [] = [];
  if (relatedMerchants && relatedMerchants.length) {
    for (const per of relatedMerchants) {
      const merchant = await Merchant.findById(per)
      if (merchant) {
        relatedMerchant = [...relatedMerchant, merchant]
      }
    }
  }

  const merchant = await Merchant.create({
    name,
    description,
    beautifulPlace,
    address,
    facebookLink,
    location: {
      coordinates: [longitude || 0, latitude || 0],
      type: "Point"
    },
    image3d: image3d,
    latitude: latitude || 0,
    longitude: longitude || 0,
    sort,
    email,
    socialLink,
    phone,
    phoneSecond,
    coverImage: coverImage,
    profile: profile,
    profileType,
    mainImage,
    images,
    videos,
    isCommercial,
    commercialType,
    commercialSubType,
    nearbyBeautifulPlaces: places,
    nearByMerchants: merchants,
    relatedMerchants: relatedMerchant,
    promotionalVideoUrl: promotionalVideoUrl,
    reviewReelUrl
  });
  res.status(200).json(merchant);
})

export const apiMerchantCreate: IApi = {
  uri: "/api/merchants",
  method: "POST",
  body: {
    name: "string",
    description: "string",
    address: "string",
    longitude: "number min: -180, max: 180",
    latitude: "number min: -90, max: 90",
    sort: "number",
    mainImage: "string",
    email: "string",
    facebookLink: "string",
    profile: "string",
    profileType: "string",
    phone: "string",
    phoneSecond: "string",
    coverImage: "string",
    images: "string[]",
    videos: "string[]",
    relatedMerchants: "string[]",
    promotionalVideoUrl: "string",
  },
  response: "IMerchant",
  description: "Admin merchant create api",
  validations: ["Check admin", "Check image id", "Check video ids"]
}