import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { Tour } from "../../../model/Tour";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TOURS_TYPES } from "../../../constant/TOURS_TYPES";

export const tourGetRouter = Router().get("/:id([0-9a-fA-F]{24})", async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tour = await Tour.findOne({ deletedAt: null, type: TOURS_TYPES.DAYLIGHT_DISCOVERIES.code, _id: id })
    .populate([{
      path: "mainImage",
      model: "Image",
    }, {
      path: "highlights.image",
      model: "Image",
    }, {
      path: "highlights.images",
      model: "Image",
    }, {
      path: "profile",
      model: "Image",
    }, {
      path: "packages",
      model: "TourPricingOverview",
      populate: {
        path: "type",
        model: "Reference"
      }
    },]);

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
