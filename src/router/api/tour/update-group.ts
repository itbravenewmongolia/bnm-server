import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourGroup } from "../../../model/TourGroup";
import { ITour, Tour } from "../../../model/Tour";
import Joi from "joi";

const schema = Joi.object({
  tour: Joi.string().optional().allow(null, ""),
  prices: Joi.array().items(Joi.object({
    minUser: Joi.number().required(),
    maxUser: Joi.number().required(),
    perUserPrice: Joi.number().required(),
  })).min(1).required(),
  status: Joi.string().required(),
  fillStatus: Joi.string().required(),
  duration: Joi.number().required(),
  price: Joi.number().required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().required(),
  isSpecialPrice: Joi.boolean().required(),
  specialPriceStartDate: Joi.date().optional().allow(null),
  specialPriceEndDate: Joi.date().optional().allow(null),
  specialPrice: Joi.array().items(Joi.object({
    minUser: Joi.number().required(),
    maxUser: Joi.number().required(),
    perUserPrice: Joi.number().required(),
  })).min(1).required(),
});

type IBody = {
  tour: string;
  price: number,
  status: string;
  fillStatus: string;
  duration: number,
  prices: {
    minUser: number;
    maxUser: number;
    perUserPrice: number;
  }[];
  startDate: Date;
  endDate: Date;
  isSpecialPrice: boolean;
  specialPriceStartDate: Date;
  specialPriceEndDate: Date;
  specialPrice: {
    minUser: number;
    maxUser: number;
    perUserPrice: number;
  }[];
};

export const tourGroupUpdatedRouter = Router().put("/group/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    tour: tourId,
    price,
    status,
    fillStatus,
    duration,
    prices,
    startDate,
    endDate,
    isSpecialPrice,
    specialPriceStartDate,
    specialPriceEndDate,
    specialPrice
  } = req.body as IBody;
  const id = req.params.id

  const groupTour = await TourGroup.findById(id);
  if (!groupTour) {
    return next(new ValidationError("Багц аялал олдсонгүй.!"))
  }
  let tour: ITour | null = null;
  if (tourId) {
    tour = await Tour.findById(tourId)
    if (!tour) {
      return next(new ValidationError("Аялал олдсонгүй!."))
    }
  }

  const tourGroup = groupTour.set({
    tour: tour,
    startDate,
    endDate,
    status,
    fillStatus,
    duration,
    price,
    prices,
    isSpecialPrice,
    specialPriceStartDate,
    specialPriceEndDate,
    specialPrice
  })

  await tourGroup.save();
  res.json(tourGroup);
});

export const apiTourCreate: IApi = {
  uri: "/api/tour",
  method: "POST",
  body: {
    name: "string",
    description: "string",
    price: "number",
    images: "string[]",
    startDate: "Date",
    endDate: "Date",
    mainImage: "string",
    profile: "string",
    duration: "string",
    date: "string",
    type: "string"
  },
  response: "ITour",
  description: "Tour create api",
  validations: ["Check admin", "check image id"]
};
