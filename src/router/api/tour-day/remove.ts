import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { ObjectId } from "../../../helpers";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourActivities } from "../../../model/TourActivities";
import { TourDay } from "../../../model/TourDay";

export const tourDayDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourDay = await TourDay.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourDay) {
    return next(new ValidationError( "Ангилал олдсонгүй."));
  }

  await tourDay.set({
    deletedAt: new Date()
  }).save();

  res.json({ success: true });
});

export const apiTourDayDelete: IApi = {
  uri: "/api/tour-activities/:id",
  method: "DELETE",
  response: "boolean",
  description: "Tour day delete api",
  validations: ["Check admin", "Check tour day id"]
};
