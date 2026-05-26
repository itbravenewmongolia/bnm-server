import { NextFunction, Router } from "express";
import { erp, Request, Response } from "../../../middlewares/erp";
import { validate } from "../../../middlewares/validate.middleware";
import { resolveImageById, resolveImagesByIds } from "../../../utils/erp-media";
import { NotfoundError } from "../../../utils/error-handlers";
import { Merchant } from "../../../model/Merchant";
import { Service } from "../../../model/Service";
import { IImage } from "../../../model/Image";
import { ObjectId } from "../../../helpers";
import Joi from "joi";

const schema = Joi.object({
  _id: Joi.string().max(45).required(),
  name: Joi.string().max(100).required(),
  merchant: Joi.string().max(45).required(),
  price: Joi.number().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
  images: Joi.array().items(Joi.string()).optional(),
  mainImage: Joi.string().optional().allow(null, ""),
});

type IBody = {
  _id: string;
  name: string;
  merchant: string;
  price?: number;
  description?: string;
  images?: string[];
  mainImage?: string;
};

export const serviceChangedRouter = Router().post("/changed", validate(schema), erp, async (req: Request, res: Response, next: NextFunction) => {
  const {
    _id,
    name,
    description,
    merchant,
    price,
    images: rawImages,
    mainImage: mainImageId,
  }: IBody = req.body;

  let service = await Service.findById(_id);

  const merchantDoc = await Merchant.findById(merchant);
  if (!merchantDoc) {
    return next(new NotfoundError("Харилцагч байгууллага олдсонгүй."));
  }

  let images: IImage[] = [];
  if (rawImages && rawImages.length > 0) {
    images = await resolveImagesByIds(rawImages);
    if (images.length !== rawImages.length) {
      return next(new NotfoundError("Зарим зураг олдсонгүй."));
    }
  }

  let mainImage: IImage | null = null;
  if (mainImageId) {
    mainImage = await resolveImageById(mainImageId);
    if (!mainImage) {
      return next(new NotfoundError("Нүүр зураг олдсонгүй."));
    }
  }

  if (service) {
    await service.set({
      name,
      description,
      price: price ?? null,
      merchant: merchantDoc,
      images,
      mainImage,
      updatedBy: req.admin,
    }).save();
  } else {
    service = await Service.create({
      _id: ObjectId(_id),
      merchant: merchantDoc,
      name,
      description,
      price: price ?? null,
      createdType: "ERP",
      images,
      mainImage,
    });
  }

  res.status(200).json(service);
});
