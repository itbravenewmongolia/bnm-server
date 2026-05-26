import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { NotfoundError } from "../../../utils/error-handlers";
import { TourDay } from "../../../model/TourDay";

export const tourDayGetRouter = Router().get("/:id([0-9a-fA-F]{24})", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourDay = await TourDay.findOne({ deletedAt: null, _id: id })
    .populate([
      {
        model: "TourActivities",
        path : "tourActivities"
      },
      {
        model: "BeautifulPlace",
        path : "beautifulPlaces"
      },
      {
        model: "TourActivities",
        path : "que.tourActivities"
      },
      {
        model: "BeautifulPlace",
        path : "que.beautifulPlace"
      },
    ])

  if (!tourDay) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  res.json(tourDay);
});

export const apiTourDayGet: IApi = {
  uri: "/api/tour-day/:id",
  method: "GET",
  response: "ITourDay",
  description: "Tour activities get api",
  validations: ["Check admin"]
};
