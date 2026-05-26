import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IImage, Image } from "../../../model/Image";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { IMerchant, Merchant } from "../../../model/Merchant";
import { IVideo, Video } from "../../../model/Video";
import { BeautifulPlace, IBeautifulPlace } from "../../../model/BeautifulPlace";
import { ObjectId } from "../../../helpers";
import { IReference, Reference } from "../../../model/Reference";

const schema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().required(),
  image3d: Joi.string().optional().allow(null),
  videos: Joi.array().items(Joi.string()).optional(),
  images: Joi.array().items(Joi.string()).optional(),
  mainImage: Joi.string().optional(),
  facebookLink: Joi.string().optional().allow(null, ""),
  email: Joi.string().optional().allow(null, ""),
  coverImage: Joi.string().optional().allow(null, ""),
  sort: Joi.number().required(),
  latitude: Joi.number().optional().min(-90).max(90),
  longitude: Joi.number().optional().min(-180).max(180),
  phone: Joi.string().required(),
  socialLink: Joi.string().optional().allow(null, ""),
  address: Joi.string().required(),
  phoneSecond: Joi.string().optional().allow(null, ""),
  profile: Joi.string().required(),
  profileType: Joi.string().required(),
  beautifulPlace: Joi.string().optional().allow(null, ""),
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
  reviewReelUrl: Joi.string().optional().allow(null, "")
});

type IBody = {
  name: string,
  description: string,
  image3d: string,
  mainImage: string,
  coverImage?: string,
  videos: string[],
  images: string[],
  longitude: number,
  latitude: number,
  facebookLink: string,
  socialLink: string,
  phone: string,
  email: string,
  phoneSecond: string,
  profile: string,
  address: string,
  profileType: string,
  beautifulPlace: string,
  sort: number,
  isCommercial: boolean,
  commercialType: string,
  commercialSubType?: string,
  nearbyBeautifulPlaces?: string[];
  nearByMerchants?: string[];
  relatedMerchants?: string[];
  promotionalVideoUrl?: string;
  reviewReelUrl?: string;
}

export const merchantUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    description,
    image3d: raw3dImage,
    mainImage: mainImageId,
    coverImage: coverImageId,
    videos: rawVideos,
    images: rawImages,
    longitude,
    latitude,
    email,
    phone,
    address,
    socialLink,
    facebookLink,
    phoneSecond,
    profile: profileId,
    profileType,
    beautifulPlace: beautifulPlaceId,
    sort,
    isCommercial,
    commercialType,
    commercialSubType,
    nearbyBeautifulPlaces,
    nearByMerchants,
    relatedMerchants,
    promotionalVideoUrl,
    reviewReelUrl
  }: IBody = req.body;

  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  let merchant = await Merchant.findOne(filters);

  if (!merchant) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  const profile = await Image.findById(profileId);
  if (!profile) {
    return next(new NotfoundError("Профайл зураг олдсонгүй."));
  }

  const mainImage = await Image.findById(mainImageId);
  if (!mainImage) {
    return next(new NotfoundError("Зураг олдсонгүй."));
  }
  let videos: IVideo[] | [] = [];
  if (rawVideos && rawVideos.length > 0) {
    videos = await Video.find({ _id: { $in: rawVideos.map(video => ObjectId(video)) } });
    if (videos.length !== rawVideos.length) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }
  let images: IImage[] | [] = [];
  if (rawImages && rawImages.length > 0) {
    images = await Image.find({ _id: { $in: rawImages.map(image => ObjectId(image)) } });
    if (images.length !== rawImages.length) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }
  let beautifulPlace: IBeautifulPlace | null = null;
  if (beautifulPlaceId) {
    beautifulPlace = await BeautifulPlace.findById(beautifulPlaceId);
    if (!beautifulPlace) {
      return next(new NotfoundError("Алдаа гарлаа"))
    }
  }

  let coverImage: IImage | null = null;
  if (coverImageId) {
    coverImage = await Image.findById(coverImageId)
    if (!coverImage) {
      return next(new NotfoundError("Үндсэн төрлийн лавлагаа олдсонгүй"))
    }
  }

  const sortCheck = await Merchant.findOne({
    sort: sort,
    _id: { $ne: merchant._id },
    deletedAt: null,
    isCommercial: isCommercial,
    beautifulPlace: beautifulPlace
  });

  if (sortCheck) {
    return next(new NotfoundError("Дугаарлалт давхардаж байна!."));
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
  let image3d: IImage | null = null;
  if (raw3dImage) {
    image3d = await Image.findById(raw3dImage)
    if (!image3d) {
      return next(new NotfoundError("Үндсэн төрлийн лавлагаа олдсонгүй"))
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
  merchant = await merchant.set({
    name: name,
    description: description,
    mainImage: mainImage,
    videos: videos,
    images: images,
    image3d: image3d,
    email,
    socialLink: socialLink,
    location: {
      coordinates: [longitude || 0, latitude || 0],
      type: "Point"
    },
    facebookLink,
    coverImage: coverImage,
    latitude: latitude || 0,
    longitude: longitude || 0,
    phone: phone,
    phoneSecond: phoneSecond,
    profile: profile,
    address: address,
    profileType: profileType,
    sort: sort,
    beautifulPlace,
    isCommercial,
    commercialType,
    commercialSubType,
    updatedBy: req.admin,
    nearbyBeautifulPlaces: places,
    nearByMerchants: merchants,
    relatedMerchants: relatedMerchant,
    promotionalVideoUrl: promotionalVideoUrl,
    reviewReelUrl
  }).save();

  res.status(200).json(merchant);
})

export const apiMerchantUpdate: IApi = {
  uri: "/api/merchants/:id",
  method: "PUT",
  body: {
    name: "string",
    description: "string",
    mainImage: "string",
    videos: "string[]",
    images: "string[]",
    longitude: "number",
    email: "string",
    facebookLink: "string",
    latitude: "number",
    beautifulPlace: "string",
    sort: "number",
    phone: "string",
    phoneSecond: "string",
    profile: "string",
    address: "string",
    profileType: "string",
    relatedMerchants: "string[]",
    promotionalVideoUrl: "string",
  },
  response: "IMerchant",
  description: "Admin merchant update api",
  validations: ["Check admin", "Check image id", "Check video ids", "Check beautiful place"]
}