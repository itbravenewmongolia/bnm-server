import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { InfoCategory } from "../../../model/InfoCategory";
import { ObjectId } from "../../../helpers";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourActivities } from "../../../model/TourActivities";

export const tourActivitiesDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourActivities = await TourActivities.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourActivities) {
    return next(new ValidationError( "Ангилал олдсонгүй."));
  }

  await tourActivities.set({
    deletedAt: new Date()
  }).save();

  res.json({ success: true });
});

export const apiTourActivitiesDelete: IApi = {
  uri: "/api/tour-activities/:id",
  method: "DELETE",
  response: "boolean",
  description: "Info category delete api",
  validations: ["Check admin", "Check info category id"]
};
