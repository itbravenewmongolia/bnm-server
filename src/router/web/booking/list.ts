import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { BOOKING_STATUS } from "../../../constant/BOOKING_STATUS";
import { IPropertyVersion } from "../../../model/PropertyVersion";
import { IApi } from "../../pub/documentation/get-apis";
import { Booking } from "../../../model/Booking";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  page: Joi.string().required(),
  limit: Joi.string().required(),
  status: Joi.string().optional().allow(null).valid(...Object.values([BOOKING_STATUS.CANCELED.code, BOOKING_STATUS.PAID.code, BOOKING_STATUS.PENDING.code, BOOKING_STATUS.CANCEL_REQUESTED.code])),
  startDate: Joi.string().optional().allow(null),
  endDate: Joi.string().optional().allow(null),
  query: Joi.string().optional().allow(null, "")
});

export const bookingListRouter = Router().get("/", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    page,
    limit,
    status,
    startDate,
    endDate,
    query
  } = req.query as {
    page: string,
    limit: string,
    status?: string | null,
    startDate?: string | null,
    endDate?: string | null,
    query?: string | null,
  };

  const filters: QueryOptions = {
    user: req.user
  };

  if (status) {
    filters.status = status;
  }

  if (startDate) {
    filters.endDate = {
      $gt: startDate
    };
  }

  if (endDate) {
    filters.startDate = {
      $lte: endDate
    };
  }

  if (query && query !== "") {
    filters.$or = [{
      search: {
        $regex: query,
        $options: "i"
      }
    }];
  }

  const count = await Booking.countDocuments(filters);
  const rows = await Booking.find(filters)
    .sort({
      _id: -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([
      {
        path: "merchant",
        model: "Merchant",
        populate: [
          {
            model: "Image",
            path: "profile"
          },
          {
            model: "Image",
            path: "mainImage"
          }
        ]
      },
      {
        path: "propertyVersion",
        model: "PropertyVersion",
      }, {
        path: "items",
        model: "BookingItem",
        populate: [{
          path: "property",
          model: "Property",
          populate: [{
            model: "Image",
            path: "mainImage"
          }]
        }]
      }
    ])
    .lean();

  res.status(200).json({
    count: count,
    rows: rows
      ?.filter(Boolean)
      .map((row) => {
        const propertyVersion = row.propertyVersion as IPropertyVersion | undefined;

        if (!propertyVersion) {
          return {
            ...row,
            property: null,
            propertyVersion: undefined,
          };
        }

        return {
          ...row,
          property: {
            ...propertyVersion,
            _id: propertyVersion.property ?? undefined,
          },
          propertyVersion: undefined,
        };
      }) ?? []
  });
});

export const appBookingList: IApi = {
  uri: "/app/bookings/:id",
  method: "GET",
  query: {
    page: "number",
    limit: "number",
    status: "CANCELED | PAID | PENDING",
    startDate: "Date",
    endDate: "Date",
    query: "string | null"
  },
  response: {
    count: "number",
    rows: "IBooking[]"
  },
  description: "App user get booking",
  validations: ["Check user"]
}