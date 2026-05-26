import { NextFunction, Router } from "express";
import { ObjectId } from "../../../helpers";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourPricingOverview } from "../../../model/TourPricingOverview";

export const tourPricingOverviewDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourPricingOverview = await TourPricingOverview.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourPricingOverview) {
    return next(new ValidationError( "Tour vehicle is not found."));
  }

  await tourPricingOverview.set({
    deletedAt: new Date()
  }).save();

  res.json({ success: true });
});

export const apiTourPricingOverviewDelete: IApi = {
  uri: "/api/tour-pricing-overview/:id",
  method: "DELETE",
  response: "boolean",
  description: "Tour pricing overview delete api",
  validations: ["Check admin", "Check tour pricing overview id"]
};
