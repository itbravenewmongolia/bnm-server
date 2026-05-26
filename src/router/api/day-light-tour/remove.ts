import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { InfoCategory } from "../../../model/InfoCategory";
import { ObjectId } from "../../../helpers";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Tour } from "../../../model/Tour";
import { TOURS_TYPES } from "../../../constant/TOURS_TYPES";

export const tourDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tour = await Tour.findOne({ deletedAt: null, type: TOURS_TYPES.DAYLIGHT_DISCOVERIES.code, _id: ObjectId(id) });
  if (!tour) {
    return next(new ValidationError( "Ангилал олдсонгүй."));
  }

  await tour.set({
    deletedAt: new Date()
  }).save();

  res.json({ success: true });
});

export const apiTourDelete: IApi = {
  uri: "/api/day-light-tour/:id",
  method: "DELETE",
  response: "boolean",
  description: "Day-light tour delete api",
  validations: ["Check admin", "Check id"]
};
