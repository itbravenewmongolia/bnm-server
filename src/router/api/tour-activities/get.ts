import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { NotfoundError } from "../../../utils/error-handlers";
import { TourActivities } from "../../../model/TourActivities";

export const tourActivitiesGetRouter = Router().get("/:id([0-9a-fA-F]{24})", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourActivities = await TourActivities.findOne({ deletedAt: null, _id: id });

  if (!tourActivities) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  res.json(tourActivities);
});

export const apiTourActivitiesGet: IApi = {
  uri: "/api/tour-activities/:id",
  method: "GET",
  response: "ITourActiviteis",
  description: "Tour activities get api",
  validations: ["Check admin"]
};
