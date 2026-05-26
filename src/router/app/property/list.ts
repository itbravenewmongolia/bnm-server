import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { PROPERTY_STATUS } from "../../../constant/PROPERTY_STATUS";
import { PropertyCalendar } from "../../../model/PropertyCalendar";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError } from "../../../utils/error-handlers";
import { IWishlist, Wishlist } from "../../../model/Wishlist";
import { getDateDiff } from "../../../utils/get-date-diff";
import { PropertyTag } from "../../../model/PropertyTag";
import { IApi } from "../../pub/documentation/get-apis";
import { PipelineStage, QueryOptions } from "mongoose";
import { getAmount } from "../../../utils/get-amount";
import { Property } from "../../../model/Property";
import { ERRORS } from "../../../constant";
import { User } from "../../../model/User";
import Joi from "joi";

const schema = Joi.object({
  query: Joi.string().optional().allow(null, ""),
  merchant: Joi.string().optional().allow(null),
  startDate: Joi.string().optional().allow(null),
  endDate: Joi.string().optional().allow(null),
  personCount: Joi.object({
    min: Joi.string().optional().allow(null),
    max: Joi.string().optional().allow(null)
  }).optional().allow(null),
  priceMin: Joi.string().optional().allow(null),
  priceMax: Joi.string().optional().allow(null),
  tag: Joi.string().optional().allow(null),
  page: Joi.string().required(),
  limit: Joi.string().required()
});

type IQuery = {
  query?: string | null | "";
  merchant?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  personCount?: {
    min: string | null,
    max: string | null
  };
  priceMin?: string | null;
  priceMax?: string | null;
  tag?: string | null;
  page: string;
  limit: string;
}

export const propertyListRouter = Router().get("/", validate(schema), appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  const {
    query,
    merchant: merchantId,
    startDate,
    endDate,
    personCount,
    priceMin,
    priceMax,
    tag: tagId,
    page,
    limit
  } = req.query as IQuery;

  const filters: QueryOptions = {
    deletedAt: null,
    status: PROPERTY_STATUS.CONFIRMED.code,
    isActive: true,
    isAdminActive: true
  };

  if (query && query !== "") {
    filters.$or = [{
      name: {
        $regex: new RegExp(query, "i")
      }
    }];
  }

  if (merchantId) {
    const merchant = await User.findOne({
      _id: merchantId,
    });

    if (!merchant) {
      return next(new NotfoundError("Мерчант олдсонгүй."));
    }

    filters.merchant = merchant;
  }

  if (tagId) {
    const tag = await PropertyTag.findById(tagId);

    if (!tag) {
      return next(new NotfoundError(ERRORS.TAG_NOT_FOUND));
    }

    filters.tags = {
      $in: [tag]
    };
  }

  if (startDate && endDate) {
    const propertyCalendarMatcher: QueryOptions = {
      date: {
        $gte: new Date(startDate),
        $lt: new Date(endDate)
      },
      // availableQuantity: { // tur ucrin olno
      //   $gt: 0
      // }
    };

    const aggregation: PipelineStage[] = [
      {
        $match: propertyCalendarMatcher
      },
      {
        $group: {
          _id: "$property"
        }
      }
    ];

    const unavailablePropertyIds = (await PropertyCalendar.aggregate(aggregation)).map((item) => item._id);

    filters._id = {
      $nin: unavailablePropertyIds
    };
  }

  if (personCount) {
    if (personCount.min) {
      filters.capacity = {
        $gte: Number(personCount.min)
      };
    }
    if (personCount.max) {
      filters.capacity = {
        $gte: Number(personCount.max)
      };
    }
  }

  if (priceMin) {
    filters.price = {
      $gte: Number(priceMin)
    };
  }

  if (priceMax) {
    filters.price = {
      ...(filters.price || {}),
      $lte: Number(priceMax)
    };
  }

  const count = await Property.countDocuments(filters);
  const rows = await Property.find(filters)
    .sort({
      _id: -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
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
    }])
    .lean();

  let wishlists: IWishlist[] = [];

  if (req.user) {
    wishlists = await Wishlist.find({
      user: req.user,
      property: {
        $in: rows.map((row) => row._id)
      }
    });
  }

  const hasDateRange = !!(startDate && endDate);
  const normalizedStartDate = hasDateRange ? new Date(startDate as string) : null;
  const normalizedEndDate = hasDateRange ? new Date(endDate as string) : null;
  const nights = hasDateRange && normalizedStartDate && normalizedEndDate
    ? getDateDiff(normalizedStartDate, normalizedEndDate)
    : 0;

  res.status(200).json({
    count: count,
    rows: await Promise.all(rows.map(async (row) => {
      const isSaved = !!wishlists.find((item) => (item as any).property?.toString() === row._id.toString());

      if (!hasDateRange || !normalizedStartDate || !normalizedEndDate) {
        return {
          ...row,
          isSaved,
          totalPrice: null,
          dateRangePrice: null
        };
      }

      const price = await getAmount(row as any, normalizedStartDate, normalizedEndDate);

      return {
        ...row,
        isSaved,
        totalPrice: price.totalAmount,
        dateRangePrice: {
          startDate: normalizedStartDate,
          endDate: normalizedEndDate,
          nights,
          amount: price.amount,
          discount: price.discount,
          totalAmount: price.totalAmount,
          averageNightlyPrice: nights > 0 ? price.totalAmount / nights : price.totalAmount,
          currency: "MNT"
        }
      };
    }))
  });
})

export const appPropertyList: IApi = {
  uri: "/app/properties",
  method: "GET",
  query: {
    page: "number",
    limit: "number",
    query: "string | null",
    merchant: "string | null",
    startDate: "string | null",
    endDate: "string | null",
    personCount: "{min: string, max: string} | null",
    priceMin: "string | null",
    priceMax: "string | null",
    tag: "string | null",
  },
  response: {
    count: "number",
    rows: "IProperty[]"
  },
  description: "App user properties list",
  validations: ["Check user (not required)"]
}
