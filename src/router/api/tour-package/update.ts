import { NextFunction, Router } from "express";
import Joi from "joi";
import { ObjectId } from "../../../helpers";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { TourPackage } from "../../../model/TourPackage";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TOUR_PACKAGE_TYPES } from "../../../constant/TOUR_PACKAGE_TYPES";

const schema = Joi.object({
  title       : Joi.string().required(),
  type       : Joi.string().valid(...Object.values(TOUR_PACKAGE_TYPES)).optional().allow(null, ""), 

});

type IBody = {
  title: string;
  type: string;
};

export const tourPackageUpdateRouter = Router().put("/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const { title, type } = req.body as IBody;

  let tourPackage = await TourPackage.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourPackage) {
    return next(new ValidationError("Tour package is not found."));
  }

  tourPackage = await tourPackage.set({
    title       : title,
    type       : type,
  }).save();

  res.json(tourPackage);
});

export const apiTourPackageUpdate: IApi = {
  uri: "/api/tour-package/:id",
  method: "PUT",
  body: {
    title: "string",
    type: "string",
  },
  response: "ITourPackage",
  description: "tour package update api",
  validations: ["Check admin", "check tour package id"]
};