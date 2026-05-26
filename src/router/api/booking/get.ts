import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { Booking } from "../../../model/Booking";
import { IBookingItem } from "../../../model/BookingItem";
import { NotfoundError } from "../../../utils/error-handlers";
import { IPropertyVersion } from "../../../model/PropertyVersion";

export const bookingGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const booking = await Booking.findById(id)
    .populate([{
      path: "user",
      model: "User",
    }, {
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
      }]
    }, {
      path: "payment",
      model: "Payment"
    }, {
      path: "merchant",
      model: "Merchant",
    }, {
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
        }]
      }, {
        path: "merchant",
        model: "Merchant",
      }]
    }]);

  if (!booking) {
    return next(new NotfoundError("Захиалга олдсонгүй."));
  }

  const propertyVersion = booking.propertyVersion as IPropertyVersion;

  if (!propertyVersion) {
    const items = (((booking as any).items || []) as IBookingItem[]).map((item) => {
      const itemPropertyVersion = item.propertyVersion as IPropertyVersion;

      if (!itemPropertyVersion) {
        return item;
      }

      return {
        ...item.toJSON(),
        property: {
          ...itemPropertyVersion.toJSON(),
          _id: itemPropertyVersion.property
        },
        propertyVersion: undefined
      };
    });

    res.status(200).json({
      ...booking.toJSON(),
      items,
      property: items.length === 1 ? (items[0] as any).property : undefined,
      propertyVersion: undefined
    });
    return;
  }

  res.status(200).json({
    ...booking.toJSON(),
    items: (((booking as any).items || []) as IBookingItem[]).map((item) => {
      const itemPropertyVersion = item.propertyVersion as IPropertyVersion;

      if (!itemPropertyVersion) {
        return item;
      }

      return {
        ...item.toJSON(),
        property: {
          ...itemPropertyVersion.toJSON(),
          _id: itemPropertyVersion.property
        },
        propertyVersion: undefined
      };
    }),
    property: {
      ...propertyVersion.toJSON(),
      _id: propertyVersion.property
    },
    propertyVersion: undefined
  });
})

export const apiBookingGet: IApi = {
  uri: "/api/bookings/:id",
  method: "GET",
  response: "IBooking",
  description: "Admin bookings get api",
  validations: ["Check admin"]
}
