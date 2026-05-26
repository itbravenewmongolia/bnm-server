import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { Property } from "../../../model/Property";
import { NotfoundError } from "../../../utils/error-handlers";
import { PropertyCalendar } from "../../../model/PropertyCalendar";
import { IApi } from "../../pub/documentation/get-apis";

export const propertyGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const property = await Property.findOne(filters)
    .populate([{
      path    : "merchant",
      model   : "Merchant",
    }, {
      path : "images",
      model: "Image"
    }, {
      path : "mainImage",
      model: "Image"
    }, {
      path : "tags",
      model: "PropertyTag"
    }])
    .lean();

  if (!property) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  const calendars = await PropertyCalendar.find({
    property: property
  }).sort({
    date: 1
  });

  res.status(200).json({
    ...property,
    calendars: calendars
  });
})

export const apiPropertyGet: IApi = {
  uri: "/api/properties/:id",
  method: "GET",
  response: {
    success: "true"
  },
  description: "Admin property get api",
  validations: ["Check admin", "Check property"]
}