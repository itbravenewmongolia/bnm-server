import { NextFunction, Router } from "express";
import { QueryOptions } from "mongoose";
import { Property } from "../../../model/Property";
import { NotfoundError } from "../../../utils/error-handlers";
import { PropertyCalendar } from "../../../model/PropertyCalendar";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IWishlist, Wishlist } from "../../../model/Wishlist";
import { IApi } from "../../pub/documentation/get-apis";

export const propertyGetRouter = Router().get("/:id", appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null,
    isActive :true,
    isAdminActive: true,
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

  let wishlist: IWishlist | null = null;

  if (req.user) {
    wishlist = await Wishlist.findOne({
      property: property,
      user    : req.user
    });
  }

  res.status(200).json({
    ...property,
    calendars: calendars,
    isSaved   : !!wishlist,
  });
})

export const appPropertyGet: IApi = {
  uri: "/app/properties/:id",
  method: "GET",
  response: "IProperty",
  description: "App user property get",
  validations: ["Check user (not required)"]
}