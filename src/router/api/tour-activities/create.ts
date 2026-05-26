import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { TourActivities } from "../../../model/TourActivities";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  name: Joi.string().max(100).required(),
  icon: Joi.string().optional().allow(null, ""),
});

type IBody = {
  name: string;
  icon?: string;
};
export const tourActivitiesCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { name, icon } = req.body as IBody;

  const activities = await TourActivities.create({
    name: name.trim(),
    icon,
  });

  res.json(activities);
});

export const apiTourActivitiesCreate: IApi = {
  uri: "/api/tour-activities",
  method: "POST",
  body: {
    name: "string",
    icon: "string",
  },
  response: "ITourActivities",
  description: "Tour activities create api",
  validations: ["Check admin", "check image id"]
};
