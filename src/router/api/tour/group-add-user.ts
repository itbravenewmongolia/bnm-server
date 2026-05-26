import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { TourGroupUser } from "../../../model/TourGroupUser";
import { IApi } from "../../pub/documentation/get-apis";
import { TourGroup } from "../../../model/TourGroup";
import Joi from "joi";

const schema = Joi.object({
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  phone: Joi.string().required(),
  phoneSecond: Joi.string().required(),
  email: Joi.string().required(),
  tourGroup: Joi.string().max(45).required(),
  description: Joi.string().required(),
});

type IBody = {
  firstName: string;
  lastName: string;
  phone: string;
  phoneSecond: string;
  email: string;
  tourGroup: string;
  description: string;
};

export const tourAddUserGroupRouter = Router().post("/group/add-user", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    firstName,
    lastName,
    phone,
    phoneSecond,
    email,
    tourGroup: tourGroupId,
    description
  } = req.body as IBody;

  const tourGroup = await TourGroup.findById(tourGroupId);
  if (!tourGroup) {
    return next(new ValidationError("Аялал олдсонгүй.!"))
  }

  const tourGroupUser = new TourGroupUser({
    firstName,
    lastName,
    phone,
    phoneSecond,
    email,
    tourGroup: tourGroup._id,
    description
  });

  await tourGroupUser.save();

  const newTouristCount = tourGroup.touristCount + 1;
  const newStatus = newTouristCount >= 1 ? "Departure Guaranteed" : "Onyl a person for guaranteed Departure";

  await TourGroup.updateOne(
    { _id: tourGroupId },
    {
      $inc: { touristCount: 1 },
      $set: { status: newStatus }
    },
  );

  res.json({
    success: true
  });
});

export const apiTourAddUserCreate: IApi = {
  uri: "/api/tour/add-user",
  method: "POST",
  body: {
    firstName: "string",
    lastName: "string",
    phone: "string",
    phoneSecond: "string",
    email: "string",
    tourGroup: "string",
    description: "string",
  },
  response: "ITour",
  description: "Tour create api",
  validations: ["Check admin", "check image id"]
};
