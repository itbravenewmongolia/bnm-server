import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { NotfoundError } from "../../../utils/error-handlers";
import { TourTag } from "../../../model/TourTag";

export const tourTagsGetRouter = Router().get("/:id([0-9a-fA-F]{24})", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tourTag = await TourTag.findOne({ deletedAt: null, _id: id });

  if (!tourTag) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  res.json(tourTag);
});

export const apiTourTagsGet: IApi = {
  uri: "/api/tour-tags/:id",
  method: "GET",
  response: "ITourTags",
  description: "Tour tags get api",
  validations: ["Check admin"]
};
