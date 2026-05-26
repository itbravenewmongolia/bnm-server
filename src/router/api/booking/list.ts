import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { QueryOptions } from "mongoose";
import { User } from "../../../model/User";
import { NotfoundError } from "../../../utils/error-handlers";
import { Booking } from "../../../model/Booking";
import { IBookingItem } from "../../../model/BookingItem";
import { IPropertyVersion } from "../../../model/PropertyVersion";
import { Merchant } from "../../../model/Merchant"

const schema = Joi.object({
  page: Joi.string().required(),
  limit: Joi.string().required(),
  status: Joi.string().optional().allow(null),
  merchant: Joi.string().optional().allow(null),
  user: Joi.string().optional().allow(null),
  query: Joi.string().optional().allow(null, ""),
  startDate: Joi.string().optional().allow(null),
  endDate: Joi.string().optional().allow(null)
});

export const bookingListRouter = Router().get("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    page,
    limit,
    status,
    merchant: merchantId,
    user: userId,
    query,
    startDate,
    endDate
  } = req.query as {
    page: string,
    limit: string,
    status?: string | null,
    merchant?: string | null,
    user?: string | null,
    query?: string | null | "",
    startDate?: string | null,
    endDate?: string | null
  };

  const filters: QueryOptions = {};

  if (status) {
    filters.status = status;
  }

  if (merchantId) {
    const merchant = await Merchant.findOne({
      _id: merchantId,
    });

    if (!merchant) {
      return next(new NotfoundError("Мерчант олдсонгүй."))
    }

    filters.merchant = merchant;
  }

  if (userId) {
    const user = await User.findOne({
      _id: userId,
    });

    if (!user) {
      return next(new NotfoundError("Хэрэглэгч олдсонгүй."))
    }

    filters.user = user;
  }

  if (query && query !== "") {
    filters.$or = [{
      search: {
        $regex: query,
        $options: "i"
      }
    }];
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

  const count = await Booking.countDocuments(filters);

  const rows = await Booking.find(filters)
    .sort({
      _id: -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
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

  res.status(200).json({
    count: count,
    rows: rows.map((row) => {
      const items = (((row as any).items || []) as IBookingItem[]).map((item) => {
        const propertyVersion = item.propertyVersion as IPropertyVersion;

        if (!propertyVersion) {
          return item;
        }

        return {
          ...item.toJSON(),
          property: {
            ...propertyVersion.toJSON(),
            _id: propertyVersion.property
          },
          propertyVersion: undefined
        };
      });
      const propertyVersion = row.propertyVersion as IPropertyVersion;

      if (!propertyVersion) {
        return {
          ...row.toJSON(),
          items,
          property: items.length === 1 ? (items[0] as any).property : undefined,
          propertyVersion: undefined
        };
      }

      return {
        ...row.toJSON(),
        items,
        property: {
          ...propertyVersion.toJSON(),
          _id: propertyVersion.property
        },
        propertyVersion: undefined
      };
    })
  });
})

export const apiBookingList: IApi = {
  uri: "/api/bookings",
  method: "GET",
  response: {
    count: "number",
    rows: "IBooking[]"
  },
  description: "Admin bookings list api",
  validations: ["Check admin"]
}
