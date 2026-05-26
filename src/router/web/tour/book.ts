import { NextFunction, Router } from "express";
import { ITourVehicle, TourVehicle } from "../../../model/TourVehicle";
import { validate } from "../../../middlewares/validate.middleware";
import { Request, Response } from "../../../middlewares/user-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { TourBooking } from "../../../model/TourBooking";
import { IApi } from "../../pub/documentation/get-apis";
import { sendEmail } from "../../../utils/ses/mailer";
import { ITour, Tour } from "../../../model/Tour";
import Joi from "joi";

enum PLATFORM {
  "WhatsApp" = "WhatsApp",
  "Instagram" = "Instagram",
  "Email" = "Email",
  "Viber" = "Viber",
  "Telegram" = "Telegram",
}

const schema = Joi.object({
  tour: Joi.string().max(45).optional().allow(null, ""),
  firstName: Joi.string().max(100).required(),
  lastName: Joi.string().optional().allow(null, ""),
  contactInfos: Joi.array().items(
    Joi.object({
      platFrom: Joi.string().valid(...Object.values(PLATFORM)).optional().allow(null, ""),
      value: Joi.string().optional().allow(null, ""),
    })
  ).allow(null),
  tourVehicle: Joi.string().optional().allow(null, ""),
  departureFromHome: Joi.date().optional().allow(null),
  returnDate: Joi.date().optional().allow(null),
  adultCount: Joi.number().required(),
  childrenCount: Joi.number().required(),
  activities: Joi.string().optional().allow(null, ""),
  travelDays: Joi.string().optional().allow(null, ""),
  travelMonth: Joi.string().optional().allow(null, ""),
  travelStyle: Joi.string().optional().allow(null, ""),
  experiences: Joi.array().items(Joi.string().optional().allow(null, "")).optional(),
  dietaryRestrictions: Joi.string().optional().allow(null, ""),
  anythingElseWeShouldKnow: Joi.string().optional().allow(null, ""),
});

type IBody = {
  tour?: string;
  firstName: string;
  lastName: string;
  contactInfos: {
    platFrom: string;
    value: string;
  }[],
  tourVehicle: string | null;
  departureFromHome: string;
  returnDate?: Date;
  adultCount?: Date;
  childrenCount: string;
  activities: string;
  travelDays: string;
  travelMonth: string;
  travelStyle: string;
  experiences?: string[];
  dietaryRestrictions: string;
  anythingElseWeShouldKnow: string;
};

export const tourBookRouter = Router().post("/book", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const body = req.body as IBody;
  const {
    tour: tourId,
    firstName,
    lastName,
    contactInfos,
    tourVehicle: tourVehicleId,
    departureFromHome,
    returnDate,
    adultCount,
    childrenCount,
    activities,
    travelDays,
    travelMonth,
    travelStyle,
    experiences,
    dietaryRestrictions,
    anythingElseWeShouldKnow,
  } = body;

  let tour: ITour | null = null;
  if (tourId) {
    tour = await Tour.findById(tourId);
    if (!tour) {
      return next(new NotfoundError("Tour олдсонгүй."));
    }
  }
  let tourVehicle: ITourVehicle | null = null;
  if (tourVehicleId) {
    tourVehicle = await TourVehicle.findById(tourVehicleId);
    if (!tourVehicle) {
      return next(new NotfoundError("Tour vehicle олдсонгүй."));
    }
  }

  const tourBooking = await TourBooking.create({
    tour,
    firstName,
    lastName,
    contactInfos,
    tourVehicle,
    departureFromHome,
    returnDate,
    adultCount,
    childrenCount,
    activities,
    travelDays,
    travelMonth,
    travelStyle,
    experiences,
    dietaryRestrictions,
    anythingElseWeShouldKnow,
  });

  const emailResult = await sendEmail({
    data: {
      firstName,
      lastName,
      contactInfos,
      tourVehicle: tourVehicle ? tourVehicle.name : null,
      departureFromHome,
      returnDate,
      adultCount,
      childrenCount,
      activities,
      travelDays,
      travelMonth,
      travelStyle,
      dietaryRestrictions,
      anythingElseWeShouldKnow,
    },
  });

  if (!emailResult.ok) {
    console.error("Tour booking email failed:", {
      message: emailResult.error.message,
      tourBookingId: String(tourBooking._id),
    });
  }

  res.json(tourBooking);
});

export const apiTourBook: IApi = {
  uri: "/api/tour-book",
  method: "POST",
  body: {
    firstName: "string",
    lastName: "string",
    phone: "string",
    contact: "array",
    departureFromHome: "string",
    returnDate: "Date",
    adultCount: "Date",
    childrenCount: "string",
    intrested: "string",
    activities: "string",
    travelDays: "string",
    travelMonth: "string",
    travelStyle: "string",
    dietaryRestrictions: "string",
    anythingElseWeShouldKnow: "string",
  },
  response: "ITourBook",
  description: "Tour activities create api",
  validations: ["Check admin", "check image id"]
};
