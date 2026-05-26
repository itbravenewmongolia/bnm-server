import { NextFunction, Router } from "express";
import { ObjectId } from "../../../helpers";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { TourPackage } from "../../../model/TourPackage";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

export const tourPackageDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourPackage = await TourPackage.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourPackage) {
    return next(new ValidationError( "Tour type is not found."));
  }

  await tourPackage.set({
    deletedAt: new Date()
  }).save();

  res.json({ success: true });
});

export const apiTourPackageDelete: IApi = {
  uri: "/api/tour-package/:id",
  method: "DELETE",
  response: "boolean",
  description: "Tour package delete api",
  validations: ["Check admin", "Check tour package id"]
};
