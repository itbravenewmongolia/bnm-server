import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { TourPricingOverview } from "../../../model/TourPricingOverview";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import Joi from "joi";
import { Reference } from "../../../model/Reference";
import { ValidationError } from "../../../utils/error-handlers";

const schema = Joi.object({
  name: Joi.string().max(100).required(),
  description: Joi.string().optional().allow(null, ""),
  type: Joi.string().max(45).optional().required(),
  mainImage: Joi.string().optional().allow(null, ""),
  prices: Joi.array().items(
    Joi.object({
      price: Joi.number().required(),
      description: Joi.string().required()
    })
  )
});

type IBody = {
  name: string;
  description: String;
  type: string;
  mainImage: String;
  prices: {
    price: number,
    description: string
  }[]
};

export const tourPricingOverviewCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    description,
    type: rId,
    mainImage,
    prices
  } = req.body as IBody;

  const reference = await Reference.findById(rId);
  if (!reference) {
    return next(new ValidationError("Лавлах сан олдсонгүй.!"))
  }
  const tourPricingOverview = await TourPricingOverview.create({
    name,
    type: reference._id,
    description,
    mainImage,
    prices
  });

  res.json(tourPricingOverview);
});

export const apiTourPricingOverviewCreate: IApi = {
  uri: "/api/tour-pricing-overview",
  method: "POST",
  body: {
    name: "string",
    description: "string",
    mainImage: "string",
    prices: "{price:string, description: string}"
  },
  response: "ITourPricingOverview",
  description: "Tour pricing overview create api",
  validations: ["Check admin", "check image id"]
};
