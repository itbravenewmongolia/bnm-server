import { NextFunction, Router } from "express";
import { erp, Request, Response } from "../../../middlewares/erp";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { PropertyCalendar } from "../../../model/PropertyCalendar";
import { IApi } from "../../pub/documentation/get-apis";
import { Wishlist } from "../../../model/Wishlist";
import { Property } from "../../../model/Property";
import { QueryOptions } from "mongoose";

export const propertyDeleteRouter = Router().delete("/:id", erp, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  const property = await Property.findOne(filters);

  if (!property) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  const calendar = await PropertyCalendar.findOne({
    property: property,
    date: {
      $gte: new Date()
    },
    bookings: {
      $nin: []
    }
  });

  if (calendar) {
    return next(new ValidationError("Захиалга бүртгэгдсэн тул устгах боломжгүй."));
  }

  await property.set({
    deletedAt: new Date(),
    deletedBy: req.admin
  }).save();

  await Wishlist.deleteMany({
    property: property
  });

  res.status(200).json({
    success: true
  });
})

export const apiPropertyDelete: IApi = {
  uri: "/api/properties/:id",
  method: "DELETE",
  response: {
    success: "true"
  },
  description: "Admin property delete api",
  validations: ["Check admin", "Check property", "Check active booking"]
}