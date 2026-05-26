import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { QueryOptions } from "mongoose";
import { Booking } from "../../../model/Booking";
import { NotfoundError } from "../../../utils/error-handlers";
import { Wishlist } from "../../../model/Wishlist";
import { IPropertyVersion } from "../../../model/PropertyVersion";

export const bookingGetRouter = Router().get("/:id", appAuth(true), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    user: req.user
  };

  const booking = await Booking.findOne(filters)
    .populate([{
      path: "propertyVersion",
      model: "PropertyVersion",
      populate: [{
        path: "merchant",
        model: "Merchant",
      }, {
        path: "images",
        model: "Image"
      }, {
        path: "mainImage",
        model: "Image"
      }, {
        path: "tags",
        model: "PropertyTag"
      }]
    }, {
      path: "merchant",
      model: "Merchant",
    }, {
      path: "payment",
      model: "Payment"
    }]);

  if (!booking) {
    return next(new NotfoundError("Захиалга олдсонгүй."));
  }

  const propertyVersion = booking.propertyVersion as IPropertyVersion;

  const wishList = await Wishlist.findOne({
    user: req.user,
    property: propertyVersion.property
  });

  res.status(200).json({
    ...booking.toJSON(),
    property: {
      ...propertyVersion.toJSON(),
      _id: propertyVersion.property,
      isSaved: !!wishList
    },
    propertyVersion: undefined,
  });
})

export const appBookingGet: IApi = {
  uri: "/app/bookings/:id",
  method: "GET",
  response: "IBooking",
  description: "App user get booking",
  validations: ["Check user"]
}