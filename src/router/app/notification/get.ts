import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { QueryOptions } from "mongoose";
import { Notification } from "../../../model/Notification";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

export const notificationGetRouter = Router().post("/:id", appAuth(true), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    user: req.user
  };

  const notification = await Notification.findOne(filters);

  if (!notification) {
    return next(new NotfoundError("Мэдэгдэл олдсогүй"))
  }

  await notification.set({
    hasGetItem: true
  }).save();

  res.status(200).json(notification);
})

export const appNotificationGet: IApi = {
  uri: "/app/notifications/:id",
  method: "GET",
  response: "INotification",
  description: "App user notification get",
  validations: ["Check user"]
}