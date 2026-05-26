import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { QueryOptions } from "mongoose";
import { Booking } from "../../../model/Booking";
import { IBookingItem } from "../../../model/BookingItem";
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
      path: "merchant",
      model: "Merchant",
      populate: [
        {
          model: "Image",
          path: "mainImage"
        },
        {
          model: "Image",
          path: "profile"
        }
      ]
    }, {
      path: "payment",
      model: "Payment"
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
        }, {
          path: "tags",
          model: "PropertyTag"
        }]
      }]
    }]);

  if (!booking) {
    return next(new NotfoundError("Захиалга олдсонгүй."));
  }

  const propertyVersion = booking.propertyVersion as IPropertyVersion;
  const items = (((booking as any).items || []) as IBookingItem[]);

  if (!propertyVersion) {
    const normalizedItems = await Promise.all(items.map(async (item) => {
      const itemPropertyVersion = item.propertyVersion as IPropertyVersion;

      if (!itemPropertyVersion) {
        return item;
      }

      const wishList = await Wishlist.findOne({
        user: req.user,
        property: itemPropertyVersion.property
      });

      return {
        ...item.toJSON(),
        property: {
          ...itemPropertyVersion.toJSON(),
          _id: itemPropertyVersion.property,
          isSaved: !!wishList
        },
        propertyVersion: undefined,
      };
    }));

    res.status(200).json({
      ...booking.toJSON(),
      items: normalizedItems,
      property: normalizedItems.length === 1 ? (normalizedItems[0] as any).property : undefined,
      propertyVersion: undefined,
    });
    return;
  }

  const wishList = await Wishlist.findOne({
    user: req.user,
    property: propertyVersion.property
  });

  res.status(200).json({
    ...booking.toJSON(),
    items: await Promise.all(items.map(async (item) => {
      const itemPropertyVersion = item.propertyVersion as IPropertyVersion;

      if (!itemPropertyVersion) {
        return item;
      }

      const rowWishList = await Wishlist.findOne({
        user: req.user,
        property: itemPropertyVersion.property
      });

      return {
        ...item.toJSON(),
        property: {
          ...itemPropertyVersion.toJSON(),
          _id: itemPropertyVersion.property,
          isSaved: !!rowWishList
        },
        propertyVersion: undefined,
      };
    })),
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
