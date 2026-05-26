import { NextFunction, Router } from "express";
import Joi from "joi";
import { QueryOptions } from "mongoose";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Wishlist } from "../../../model/Wishlist";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  type: Joi.string().valid("Accommodation", "Destinations", "Events", "Tours", "Commercial").required(),
  page: Joi.number().required(),
  limit: Joi.number().required()
});

type IQuery = {
  type: string;
  page: string;
  limit: string;
}

export const wishlistListRouter = Router().get("/", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    type,
    page,
    limit
  } = req.query as IQuery;

  const filters: QueryOptions = {
    user: req.user,
    type: type
  };

  const count = await Wishlist.countDocuments(filters);

  const rows = await Wishlist.find(filters)
    .sort({
      _id: -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path: "merchant",
      model: "Merchant",
      populate: {
        model: "Image",
        path: "profile"
      },
    }, {
      path: "beautifulPlace",
      model: "BeautifulPlace",
      populate: {
        model: "Image",
        path: "mainImage"
      },
    }]);

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const appWishlistList: IApi = {
  uri: "/app/wishlists",
  method: "GET",
  query: {
    type: "string",
    page: "number",
    limit: "number"
  },
  response: {
    count: "number",
    rows: "IWishlist[]"
  },
  description: "App user wishlist list api",
  validations: ["Check user"]
}