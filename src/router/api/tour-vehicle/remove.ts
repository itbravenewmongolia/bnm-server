import { NextFunction, Router } from "express";
import { ObjectId } from "../../../helpers";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { TourVehicle } from "../../../model/TourVehicle";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

export const tourVehicleDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourVehicle = await TourVehicle.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourVehicle) {
    return next(new ValidationError( "Tour vehicle is not found."));
  }

  await tourVehicle.set({
    deletedAt: new Date()
  }).save();

  res.json({ success: true });
});

export const apiTourVehicleDelete: IApi = {
  uri: "/api/tour-vehicle/:id",
  method: "DELETE",
  response: "boolean",
  description: "Tour vehicle delete api",
  validations: ["Check admin", "Check tour vehicle id"]
};
