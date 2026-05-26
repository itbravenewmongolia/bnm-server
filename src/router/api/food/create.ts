import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Food } from "../../../model/Food";
import { IImage, Image } from "../../../model/Image";
import { Merchant } from "../../../model/Merchant";
import { IVideo, Video } from "../../../model/Video";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  title       : Joi.string().optional(),
  sort        : Joi.number().required(),
  merchant    : Joi.string().max(45).required(),
  price       : Joi.number().optional().allow(null, ""),
  isCompromise: Joi.boolean().optional().allow(null, ""),
  url         : Joi.string().optional().allow(null, ""),
  description : Joi.string().optional().allow(null, ""),
  images      : Joi.array().items(Joi.string()).optional(),
  mainImage   : Joi.string().optional().allow(null, ""),
  mainVideo   : Joi.string().optional().allow(null, ""),
  videos      : Joi.array().items(Joi.string()).optional(),
});

type IBody = {
  title: string,  
  description: string,
  merchant: string,
  sort: number,
  url: string,
  price: string,
  isCompromise: string,
  images: string[],
  mainImage: string,
  mainVideo: string,
  videos: string[],
}

export const foodCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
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

  let images: IImage[] = [];
  if ( rawImages && rawImages.length > 0 ) {
    images = await Image.find({ _id: { $in: rawImages } });
    if ( images.length !== rawImages.length ) {
      return next(new NotfoundError("Зураг олдсонгүй."));
    }
  }
  const merchantId = await Merchant.findById(merchant)
  if ( !merchantId ) {
    return next(new NotfoundError("Байгууллага олдсонгүй.!"))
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
  if ( rawVideos && rawVideos.length ) {
    videos = await Video.find({ _id: { $in: rawVideos } });
    if ( videos.length !== rawVideos.length ) {
      return next(new NotfoundError("Видео олдсонгүй."));
    }
  }

  const food = await Food.create({
    merchant: merchantId,
    price,
    isCompromise,
    title,
    description,
    sort,
    url,
    images,
    mainImage,
    mainVideo,
    videos,
  });
  res.status(200).json(food);
})

export const apiFoodCreate: IApi = {
  uri: "/api/foods",
  method: "POST",
  body: {
    price       : "number",
    isCompromise: "boolean",
    merchant    : "string",
    title       : "string",
    description : "string",
    sort        : "number",
    images      : "string[]",
    mainImage   : "string",
    mainVideo   : "string",
    videos      : "string[]",
  },
  response: "IFeature",
  description: "Admin feature create api",
  validations: ["Check admin", "Check image id", "Check main image id", "Check main video id", "Check videos id"]
}