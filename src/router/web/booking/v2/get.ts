import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../../middlewares/user-auth";
import { NotfoundError } from "../../../../utils/error-handlers";
import { Booking } from "../../../../model/Booking";
import { QueryOptions } from "mongoose";
import { IApi } from "../../../pub/documentation/get-apis";

export const bookingV2GetRouter = Router().get("/v2/:id", appAuth(true), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    user: req.user,
  };

  const booking = await Booking.findOne(filters)
    .populate([{
      path: "items",
      model: "BookingItem",
      populate: [{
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
      }]
    }, {
      path: "merchant",
      model: "Merchant",
    }, {
      path: "payment",
      model: "Payment",
    }]);

  if (!booking) {
    return next(new NotfoundError("Захиалга олдсонгүй."));
  }

  res.status(200).json(booking);
});

export const webBookingGetV2: IApi = {
  uri: "/web/bookings/v2/:id",
  method: "GET",
  response: "IBooking",
  description: "Web user get booking (multi-item / v2 flow)",
  validations: ["Check user"],
};
