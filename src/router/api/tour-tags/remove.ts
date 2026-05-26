import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourTag } from "../../../model/TourTag";
import { ObjectId } from "../../../helpers";

export const tourTagsDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourTags = await TourTag.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourTags) {
    return next(new ValidationError("Ангилал олдсонгүй."));
  }

  await tourTags.set({
    deletedAt: new Date()
  }).save();

  res.json({ success: true });
});

export const apiTourTagsDelete: IApi = {
  uri: "/api/tour-tags/:id",
  method: "DELETE",
  response: "boolean",
  description: "Info category delete api",
  validations: ["Check admin", "Check info category id"]
};
