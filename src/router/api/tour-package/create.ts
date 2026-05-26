import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { TourPackage } from "../../../model/TourPackage";
import { IApi } from "../../pub/documentation/get-apis";
import { TOUR_PACKAGE_TYPES } from "../../../constant/TOUR_PACKAGE_TYPES";
const schema = Joi.object({
  title       : Joi.string().required(),
  type       : Joi.string().valid(...Object.values(TOUR_PACKAGE_TYPES)).optional().allow(null, ""), 
});

type IBody = {
  title: string;
  type?: string;
};
export const tourPackageCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { title, type } = req.body as IBody;

  const tourPackage = await TourPackage.create({
    title     : title,
    type,
  });

  res.json(tourPackage);
});

export const apiTourPackageCreate: IApi = {
  uri: "/api/tour-package",
  method: "POST",
  body: {
    title: "string",
    type: "string",
  },
  response: "ITourPackage",
  description: "Tour package create api",
  validations: ["Check admin"]
};
