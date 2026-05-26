import { NextFunction, Router } from "express";
import { QueryOptions } from "mongoose";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { Wishlist } from "../../../model/Wishlist";
import { IProperty } from "../../../model/Property";
import { Notification } from "../../../model/Notification";
import { changeNotificationCount } from "../../../utils/change-notification-count";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  page : Joi.number().required(),
  limit: Joi.number().required()
});

type IQuery = {
  page: string;
  limit: string;
}

export const notificationListRouter = Router().get("/", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    page,
    limit
  } = req.query as IQuery;

  const filters: QueryOptions = {
    user: req.user
  };

  const count = await Notification.countDocuments(filters);
  const rows = await Notification.find(filters)
    .sort({
      createdAt: -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));


  await changeNotificationCount({
    user      : req.user?.id,
    hasGetList: true
  });

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const appNotificationList: IApi = {
  uri: "/app/notifications",
  method: "GET",
  query: {
    page: "number",
    limit: "number"
  },
  response: {
    count: "number",
    rows: "INotification[]"
  },
  description: "App user notification list",
  validations: ["Check user"]
}