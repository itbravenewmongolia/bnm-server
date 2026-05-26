import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Food } from "../../../model/Food";
import { IImage, Image } from "../../../model/Image";
import { Merchant } from "../../../model/Merchant";
import { IVideo, Video } from "../../../model/Video";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  price       : Joi.number().optional().allow(null, ""),
  isCompromise: Joi.boolean().optional().allow(null, ""),
  merchant    : Joi.string().max(45).required(),
  title       : Joi.string().optional().allow(null, ""),
  description : Joi.string().optional().allow(null, ""),
  url         : Joi.string().optional().allow(null, ""),
  images      : Joi.array().items(Joi.string().optional().allow(null, "")).optional(),
  mainImage   : Joi.string().optional().allow(null, ""),
  mainVideo   : Joi.string().optional().allow(null, ""),
  videos      : Joi.array().items(Joi.string().optional().allow(null, "")).optional(),
  sort        : Joi.number().required(),
});

type IBody = {
  price: number,
  isCompromise?: boolean,
  merchant: string,
  title?: string,
  description?: string,
  images?: string[],
  url?: string,
  mainImage?: string,
  mainVideo?: string,
  videos?: string[],
  sort: number,
}

export const foodUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    price,
    isCompromise,
    merchant,
    title,
    description,
    url,
    images: rawImages,
    mainImage: mainImageId,
    mainVideo: mainVideoId,
    videos: rawVideos,
    sort,
  }:IBody = req.body;

  const id = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const merchantId = await Merchant.findById(merchant)
  if ( !merchantId ) {
    return next(new NotfoundError("Байгууллага олдсонгүй.!"))
  }
  const food = await Food.findOne(filters);
  if ( !food ) {
    return next(new NotfoundError("Хоол меню олдсонгүй"))
  }

  let images: IImage[] = [];
  if ( rawImages && rawImages.length > 0 ) {
    images = await Image.find({ _id: { $in: rawImages } });
    if ( images.length !== rawImages.length ) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }

  let mainImage: IImage | null = null;
  if ( mainImageId ) {
    mainImage = await Image.findById(mainImageId);
    if (!mainImage) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }

  let mainVideo: IVideo | null = null;
  if ( mainVideoId ) {
    mainVideo = await Video.findById(mainVideoId);
    if (!mainVideo) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }

  let videos: IVideo[] = [];
  if ( rawVideos && rawVideos.length > 0 ) {
    videos = await Video.find({ _id: { $in: rawVideos } });
    if ( videos.length !== rawVideos.length ) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }

  await food.set({
    price         : price,
    isCompromise  : isCompromise,
    merchant      : merchantId,
    title         : title,
    description   : description,
    image         : images,
    sort          : sort,
    url           : url,
    images        : images,
    mainImage     : mainImage,
    mainVideo     : mainVideo,
    videos        : videos,
    updatedBy     : req.admin
  }).save();

  res.status(200).json(food);
})

export const apiFoodUpdate: IApi = {
  uri: "/api/foods/:id",
  method: "PUT",
  body: {
    price         : "number",
    isCompromise  : "boolean",
    merchant      : "string",
    title         : "string",
    description   : "string",
    images        : "string[]",
    url           : "string",
    mainImage     : "string",
    mainVideo     : "string",
    videos        : "string[]",
    sort          : "number",
  },
  response: "IFood",
  description: "Admin food update api",
  validations: ["Check admin", "Check image id", "Check main image id", "Check main video id", "Check videos id", "Check beautifulPlace"]
}