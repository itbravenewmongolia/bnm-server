import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { TourVehicle } from "../../../model/TourVehicle";
import { IApi } from "../../pub/documentation/get-apis";
import Joi from "joi";

const schema = Joi.object({
  name: Joi.string().max(100).required(),
  capacity: Joi.string().optional().allow(null, ""),
  bestFor: Joi.string().optional().allow(null, ""),
  mainImage: Joi.string().optional().allow(null, ""),
  description: Joi.string().optional().allow(null, ""),
});

type IBody = {
  name: string;
  capacity: String;
  bestFor: String;
  mainImage: String;
  description: String;
};

export const tourVehicleCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    capacity,
    bestFor,
    mainImage,
    description,
  } = req.body as IBody;

  const tourVehicle = await TourVehicle.create({
    name,
    capacity,
    bestFor,
    mainImage,
    description,
  });

  res.json(tourVehicle);
});

export const apiTourVehicleCreate: IApi = {
  uri: "/api/tour-vehicle",
  method: "POST",
  body: {
    name: "string",
    capacity: "string",
    bestFor: "string",
    mainImage: "string",
    description: "string",
  },
  response: "ITourVehicle",
  description: "Tour vehicle create api",
  validations: ["Check admin", "check image id"]
};
