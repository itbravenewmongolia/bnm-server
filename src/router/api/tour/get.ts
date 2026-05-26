import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Tour } from "../../../model/Tour";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourGroup } from "../../../model/TourGroup";

export const tourGetRouter = Router().get("/:id([0-9a-fA-F]{24})", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tour = await Tour.findOne({ deletedAt: null, _id: id }).populate([{
    path: "mainImage",
    model: "Image"
  }, {
    path: "images",
    model: "Image"
  }, {
    path: "profile",
    model: "Image"
  }, {
    path: "highlights.image",
    model: "Image"
  }, {
    path: "highlights.images",
    model: "Image"
  }, {
    path: "tourVehicles",
    model: "TourVehicle"
  }, {
    path: "tourDays",
    model: "TourDay"
  }, {
    path: "packages",
    model: "TourPricingOverview"
  }, {
    path: "tourPackageInclusions",
    model: "TourPackage"
  }, {
    path: "tourPackageExclusions",
    model: "TourPackage"
  }]).lean();

  if (!tour) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  let groups = await TourGroup.find({
    deletedAt: null,
    tour: tour._id
  }).lean();

  const childTours = await Tour.find({
    deletedAt: null,
    parent: tour._id
  });

  if (childTours.length) {
    const childGroups = await TourGroup.find({
      deletedAt: null,
      tour: { $in: childTours.map(p => p._id) }
    }).lean();

    if (childGroups.length) {
      groups.push(...childGroups);
    }
  }
  res.json({ ...tour, groupTours: groups });
});

export const apiTourGet: IApi = {
  uri: "/api/tour/:id",
  method: "GET",
  response: "ITour",
  description: "Tour get api",
  validations: ["Check admin"]
};
