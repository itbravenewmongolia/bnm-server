import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { TourVehicle } from "../../../model/TourVehicle";
import { IApi } from "../../pub/documentation/get-apis";

export const tourVehicleGetRouter = Router().get("/:id([0-9a-fA-F]{24})", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourVehicle = await TourVehicle.findOne({ deletedAt: null, _id: id }).populate([{
    path: "mainImage",
    model: "Image"
  }]).lean();

  if (!tourVehicle) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  res.json(tourVehicle);
});

export const apiTourVehicleGet: IApi = {
  uri: "/api/tour-vehicle/:id",
  method: "GET",
  response: "ITourVehicle",
  description: "Tour vehicle get api",
  validations: ["Check admin"]
};
