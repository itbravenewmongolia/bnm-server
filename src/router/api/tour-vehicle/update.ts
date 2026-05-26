import { NextFunction, Router } from "express";
import Joi from "joi";
import { ObjectId } from "../../../helpers";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { TourVehicle } from "../../../model/TourVehicle";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  name       : Joi.string().max(100).required(),
  description: Joi.string().optional().allow(null, ""),
  capacity: Joi.string().optional().allow(null, ""),
  bestFor: Joi.string().optional().allow(null, ""),
  mainImage: Joi.string().optional().allow(null, ""),

});

type IBody = {
  name: string;
  description: string;
  capacity: string;
  bestFor: string;
  mainImage: string;
};

export const tourVehicleUpdateRouter = Router().put("/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const { name, description, capacity, bestFor, mainImage } = req.body as IBody;

  let tourVehicle = await TourVehicle.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourVehicle) {
    return next(new ValidationError("Tour vehicle is not found."));
  }

  tourVehicle = await tourVehicle.set({
    name       : name,
    description       : description,
    capacity       : capacity,
    bestFor       : bestFor,
    mainImage       : mainImage,
  }).save();

  res.json(tourVehicle);
});

export const apiTourVehicleUpdate: IApi = {
  uri: "/api/tour-vehicle/:id",
  method: "PUT",
  body: {
    name: "string",
    description: "string",
    capacity: "string",
    bestFor: "string",
    mainImage: "string",
  },
  response: "ITourVehicle",
  description: "tour vehicle update api",
  validations: ["Check admin", "check tour vehicle id"]
};