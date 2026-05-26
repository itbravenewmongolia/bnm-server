import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourGroup } from "../../../model/TourGroup";

export const tourGroupDeletedRouter = Router().delete("/group/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id

  const groupTour = await TourGroup.findById(id);
  if (!groupTour) {
    return next(new ValidationError("Багц аялал олдсонгүй.!"))
  }

  const tourGroup = groupTour.set({
    deletedAt: new Date()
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
