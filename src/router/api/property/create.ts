import { NextFunction, Router } from "express";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Merchant } from "../../../model/Merchant";
import { NotfoundError } from "../../../utils/error-handlers";
import { IPropertyTag, PropertyTag } from "../../../model/PropertyTag";
import { ObjectId } from "../../../helpers";
import { Property } from "../../../model/Property";
import { PROPERTY_STATUS } from "../../../constant/PROPERTY_STATUS";
import { PropertyVersion } from "../../../model/PropertyVersion";
import { Image } from "../../../model/Image";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  merchant: Joi.string().required(),
  name: Joi.string().required(),
  description: Joi.string().required(),
  images: Joi.array().items(Joi.string().required()).required(),
  mainImage: Joi.string().optional().allow(null),
  longitude: Joi.number().required().min(-180).max(180),
  latitude: Joi.number().required().min(-90).max(90),
  address: Joi.string().required(),
  bedsCount: Joi.number().required(),
  price: Joi.number().required().min(0),
  maxPersonCount: Joi.number().required().min(1),
  checkInTime: Joi.string().required(),
  checkOutTime: Joi.string().required(),
  tags: Joi.array().items(Joi.string().optional().allow(null)).optional().allow(null),
});

type IBody = {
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
}

export const propertyCreateRouter = Router().post("/", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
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
  }: IBody = req.body;

  const merchant = await Merchant.findOne({
    _id: merchantId,
    deletedAt: null,
    isActive: true,
    isAdminActive: true,
  });

  if (!merchant) {
    return next(new NotfoundError("Мерчант олдсонгүй."));
  }

  const images = await Image.find({
    _id: {
      $in: imageIds
    }
  });

  if (imageIds.length !== images.length) {
    return next(new NotfoundError("Зураг олдсонгүй."))
  }

  let mainImage = null;

  if (mainImageId) {
    mainImage = await Image.findById(mainImageId);

    if (!mainImage) {
      return next(new NotfoundError("Зураг олдсонгүй."));

    }
  }

  if (!mainImage) {
    mainImage = images[0];
  }

  let tags: IPropertyTag[] = [];

  if (tagIds && tagIds.length) {
    tags = await PropertyTag.find({
      _id: {
        $in: tagIds
      }
    });

    if (tagIds.length !== tags.length) {
      return next(new NotfoundError("Таг олдсонгүй."))
    }
  }

  const propertyVersionId = ObjectId();
  const propertyId = ObjectId();

  const property = await new Property({
    _id: propertyId,
    merchant: merchant,
    name: name,
    description: description,
    images: images,
    mainImage: mainImage,
    longitude: longitude,
    latitude: latitude,
    location: {
      type: "Point",
      coordinates: [longitude, latitude]
    },
    address: address,
    bedsCount: bedsCount,
    price: price,
    maxPersonCount: maxPersonCount,
    checkInTime: checkInTime,
    checkOutTime: checkOutTime,
    status: PROPERTY_STATUS.CONFIRMED.code,
    isAdminActive: true,
    isActive: true,
    propertyVersion: propertyVersionId,
    tags: tags,
    createdBy: req.admin
  }).save();

  await new PropertyVersion({
    ...property.toJSON(),
    _id: propertyVersionId,
    property: property
  }).save();

  res.status(200).json(property);
})

export const apiPropertyCreate: IApi = {
  uri: "/api/properties",
  method: "POST",
  body: {
    merchant: "string",
    name: "string",
    description: "string",
    images: "string[]",
    mainImage: "string | null",
    longitude: "number min: -180, max: 180",
    latitude: "number min: -90, max: 90",
    address: "string",
    bedsCount: "number",
    price: "number",
    maxPersonCount: "number",
    checkInTime: "String",
    checkOutTime: "String",
    tags: "string[] | null",
  },
  response: "IProperty",
  description: "Admin property create api",
  validations: ["Check admin", "Check images ids", "Check tag ids"]
}