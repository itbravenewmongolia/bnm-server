import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { TourPackage } from "../../../model/TourPackage";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

export const tourPackageGetRouter = Router().get("/:id([0-9a-fA-F]{24})", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourPackage = await TourPackage.findOne({ deletedAt: null, _id: id });

  if (!tourPackage) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  res.json(tourPackage);
});

export const apiTourPackageGet: IApi = {
  uri: "/api/tour-package/:id",
  method: "GET",
  response: "ITourPackage",
  description: "Tour package get api",
  validations: ["Check admin"]
};
