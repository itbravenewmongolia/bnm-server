import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { ITour, Tour } from "../../../model/Tour";
import Joi from "joi";

const schema = Joi.object({
  tour: Joi.string().optional().allow(null, ""),
  minPrice: Joi.number().required(),
  maxPrice: Joi.number().required(),
  perUserPrice: Joi.number().required(),
  startDate: Joi.date().required(),
  endDate: Joi.number().required()
});

type IBody = {
  tour: string;
  minPrice: number;
  maxPrice: number;
  perUserPrice: number;
  startDate: Date;
  endDate: Date;
};

export const tourCreateRouter = Router().post("/group", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    tour: tourId
  } = req.body as IBody;

  let tour: ITour | null = null;

  if (tourId) {
    tour = await Tour.findById(tourId)
    if (!tour) {
      return next(new ValidationError("Аялал олдсонгүй!."))
    }
  }

  res.json(tour);
});

export const apiTourCreate: IApi = {
  uri: "/api/tour",
  method: "POST",
  body: {
    name: "string",
    description: "string",
    images: "string[]",
    mainImage: "string",
    profile: "string",
    duration: "string",
    date: "string",
    videoLink: "string[]",
    tourDays: "string[]",
    tourVehicles: "string[]",
    tourPackageInclusions: "string[]",
    tourPackageExclusions: "string[]",
    pricingOverview: "string",
    packages: "string[]",
    isActive: "string",
    type: "string"
  },
  response: "ITour",
  description: "Tour create api",
  validations: ["Check admin", "check image id"]
};
