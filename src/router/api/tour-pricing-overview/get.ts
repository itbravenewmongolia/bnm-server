import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourPricingOverview } from "../../../model/TourPricingOverview";

export const tourPricingOverviewGetRouter = Router().get("/:id([0-9a-fA-F]{24})", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourPricingOverview = await TourPricingOverview.findOne({ deletedAt: null, _id: id })
    .populate([{
      path: "mainImage",
      model: "Image"
    },
    {
      path: "type",
      model: "Reference"
    }]).lean();

  if (!tourPricingOverview) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  res.json(tourPricingOverview);
});

export const apiTourPricingOverviewGet: IApi = {
  uri: "/api/tour-pricing-overview/:id",
  method: "GET",
  response: "ITourPricingOverview",
  description: "Tour pricing overview get api",
  validations: ["Check admin"]
};
