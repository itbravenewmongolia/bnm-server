import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { TOURS_TYPES } from "../../../constant/TOURS_TYPES";
import { IApi } from "../../pub/documentation/get-apis";
import { Tour } from "../../../model/Tour";

export const tourGetRouter = Router().get("/:id([0-9a-fA-F]{24})", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tour = await Tour.findOne({ deletedAt: null, type: TOURS_TYPES.DAYLIGHT_DISCOVERIES.code, _id: id })
    .populate([{
      path: "mainImage",
      model: "Image",
    }, {
      path: "profile",
      model: "Image",
    }, {
      path: "highlights.image",
      model: "Image",
    }, {
      path: "highlights.images",
      model: "Image",
    }, {
      path: "packages",
      model: "TourPricingOverview",
    }]);

  if (!tour) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  res.json(tour);
});

export const apiTourGet: IApi = {
  uri: "/api/day-light-tour/:id",
  method: "GET",
  response: "ITour",
  description: "Day-light tour get api",
  validations: ["Check admin"]
};
