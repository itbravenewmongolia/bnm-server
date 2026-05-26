import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { TourPricingOverview } from "../../../model/TourPricingOverview";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { ObjectId } from "../../../helpers";
import Joi from "joi";

const schema = Joi.object({
  name: Joi.string().max(100).required(),
  type: Joi.string().max(45).optional().required(),
  description: Joi.string().optional().allow(null, ""),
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
  description: string;
  mainImage: string;
  prices: {
    price: number,
    description: string
  }[]
};

export const tourPricingOverviewUpdateRouter = Router().put("/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const {
    name,
    description,
    mainImage,
    prices
  } = req.body as IBody;

  let tourPricingOverview = await TourPricingOverview.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourPricingOverview) {
    return next(new ValidationError("Аялалын үнэ олдсонгүй.!"));
  }

  tourPricingOverview = await tourPricingOverview.set({
    name: name,
    description: description,
    mainImage: mainImage,
    prices
  }).save();

  res.json(tourPricingOverview);
});

export const apiTourPricingOverviewUpdate: IApi = {
  uri: "/api/tour-pricing-overview/:id",
  method: "PUT",
  body: {
    name: "string",
    description: "string",
    mainImage: "string",
    prices: "{price:string, description: string}"
  },
  response: "ITourPricingOverview",
  description: "tour pricing overview update api",
  validations: ["Check admin", "check tour pricing overview id"]
};