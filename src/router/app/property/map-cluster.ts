import { NextFunction, Router } from "express";
import { PipelineStage, QueryOptions } from "mongoose";
import { Property } from "../../../model/Property";
import { NotfoundError } from "../../../utils/error-handlers";
import { ERRORS } from "../../../constant";
import Joi from "joi";
import { User } from "../../../model/User";
import { PropertyTag } from "../../../model/PropertyTag";
import { PROPERTY_STATUS } from "../../../constant/PROPERTY_STATUS";
import { PropertyCalendar } from "../../../model/PropertyCalendar";
import { validate } from "../../../middlewares/validate.middleware";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IWishlist, Wishlist } from "../../../model/Wishlist";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  bounds: Joi.array()
    .items(Joi.array().items(Joi.number()).length(2))
    .length(2)
    .optional(),
  ignoreBounds: Joi.string().optional().allow(null),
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
});

type IQuery = {
  bounds?: [[number, number], [number, number]],
  ignoreBounds?: string | null,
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
}

export const propertyMapClusterRouter = Router().get("/map/cluster", validate(schema), appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  const {
    bounds,
    ignoreBounds,
    query,
    merchant: merchantId,
    startDate,
    endDate,
    personCount,
    priceMin,
    priceMax,
    tag: tagId,
  } = req.query as unknown as IQuery;

  const filters: QueryOptions = {
    deletedAt: null,
    status: PROPERTY_STATUS.CONFIRMED.code,
    isActive: true,
    isAdminActive: true
  };

  if (ignoreBounds && ignoreBounds.toLowerCase() === "false" && bounds && bounds.length) {
    const topLeft = {
      latitude: Number(bounds[0][0]),
      longitude: Number(bounds[0][1])
    };

    const bottomRight = {
      latitude: Number(bounds[1][0]),
      longitude: Number(bounds[1][1])
    };

    filters.location = {
      $geoWithin: {
        $box: [
          [(topLeft.longitude), topLeft.latitude],
          [bottomRight.longitude, bottomRight.latitude]
        ]
      }
    };
  }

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
      availableQuantity: {
        $gt: 0
      }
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

  const rows = await Property.find(filters)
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

  let wishlists: IWishlist[] = [];

  if (req.user) {
    wishlists = await Wishlist.find({
      user: req.user,
      property: {
        $in: rows.map(row => row.id)
      }
    });
  }

  // res.status(200).json(rows.map((row) => {
  //   return {
  //     ...row.toJSON(),
  //     isSaved: wishlists.find((item) => item.property.toString() === row.id)
  //   }
  // }));
  res.status(200).json(rows);
})

export const appPropertyMapCluster: IApi = {
  uri: "/app/properties/map/cluster",
  method: "GET",
  query: {
    bounds: "[[number, number], [number, number]]",
    ignoreBounds: "boolean | null",
    query: "string | null",
    merchant: "string | null",
    startDate: "string | null",
    endDate: "string | null",
    personCount: "{min: string, max: string} | null",
    priceMin: "string | null",
    priceMax: "string | null",
    tag: "string | null",
  },
  response: "IProperty[]",
  description: "App user properties list",
  validations: ["Check user (not required)"]
}