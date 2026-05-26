import { NextFunction, Router } from "express";
import Joi, { object } from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { TourActivities } from "../../../model/TourActivities";
import { TourDay } from "../../../model/TourDay";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";
const schema = Joi.object({
  name           : Joi.string().max(100).required(),
  dayName        : Joi.string().max(100).optional().allow(null, ""),
  description    : Joi.string().optional().allow(null, ""),
  travelDistance :  Joi.number().optional().allow(null),
  travelHour     :  Joi.number().optional().allow(null),
  travelMinutes    :  Joi.number().optional().allow(null),
  icon           : Joi.string().optional().allow(null, ""),
  breakFast: Joi.string().optional().allow(null, ""),
  lunch: Joi.string().optional().allow(null, ""),
  dinner: Joi.string().optional().allow(null, ""),
  overNight: Joi.string().optional().allow(null, ""),
  tourActivities: Joi.array().items(Joi.string().optional().allow(null, "")),
  beautifulPlaces: Joi.array().items(Joi.string().optional().allow(null, "")),
  que:  Joi.array().items(
    Joi.object({
      sort: Joi.number().required(),
      field: Joi.string().required(),
      index: Joi.number().required()
    }).required()
  ).min(1).required(),
});

type IBody = {
  name: string;
  dayName?: string | null;
  description?: string | null;
  travelDistance: number;
  travelHour: number;
  travelMinutes: number;
  tourActivities: string[];
  beautifulPlaces: string[];
  breakFast?: string;
  lunch?: string;
  dinner?: string;
  overNight?: string;
  que: {
    sort: number;
    field: string;
    index: number;
  }[]
};
export const tourDayCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const body = req.body as IBody;
  const {
    name,
    dayName,
    description,
    travelDistance,
    travelHour,
    breakFast,
    lunch,
    dinner,
    overNight,
    travelMinutes,
    tourActivities: rawActivities,
    beautifulPlaces: rawBeautifulPlaces,
    que
  } = body;

  const activitiesInDb = await TourActivities.find({ _id: { $in: rawActivities } });
  if (activitiesInDb.length !== rawActivities.length) {
    return next(new ValidationError("Зарим аяллын үйл ажиллагаа олдсонгүй."));
  }

  const placesInDb = await BeautifulPlace.find({ _id: { $in: rawBeautifulPlaces } });
  if (placesInDb.length !== rawBeautifulPlaces.length) {
    return next(new ValidationError("Зарим үзэсгэлэнт газрууд олдсонгүй."));
  }

  let url: string | null = null;
  let images: string[] | [] = [];

  let queData: any[] = []; 

  for (const per of que) {
    const fieldName = per.field as keyof IBody;
    const targetData = (req.body as IBody)[fieldName];

    let tourActivityId: any;
    let beautifulPlaceId: any;
    let displayName: string | null = null;

    if (fieldName === "tourActivities" && Array.isArray(targetData)) {
      const specificId = targetData[per.index];
      const activity = await TourActivities.findById(specificId);
      
      if (activity) {
        tourActivityId = specificId;
        displayName = activity.name;
      }
    }
    else if (fieldName === "beautifulPlaces" && Array.isArray(targetData)) {
      const specificId = targetData[per.index];
      const place = await BeautifulPlace.findById(specificId);

      if (place) {
        beautifulPlaceId = specificId;
        displayName = place.name;
      }
    }
    else if (typeof targetData === "string") {
      displayName = targetData;
    }

    const objectData = {
      sort: per.sort,
      field: per.field,
      name: displayName,
      tourActivities: tourActivityId || null,
      beautifulPlace: beautifulPlaceId || null
    };

    queData.push(objectData);
  }

  const tourDay = await TourDay.create({
    name,
    dayName,
    description,
    travelDistance,
    travelHour,
    travelMinutes,
    breakFast,
    lunch,
    dinner,
    overNight,
    beautifulPlaces: rawBeautifulPlaces,
    tourActivities: rawActivities,
    que: queData
  });

  res.json(tourDay);
});

export const apiTourDayCreate: IApi = {
  uri: "/api/tour-day",
  method: "POST",
  body: {
    name: "string",
    dayName: "string",
    description: "string",
    travelDistance: "number",
    travelHour: "number",
    travelMinutes: "number",
    breakFast: "string",
    lunch: "string",
    dinner: "string",
    overNight: "string",
    que: "mixed"
  },
  response: "ITourActivities",
  description: "Tour activities create api",
  validations: ["Check admin", "check image id"]
};
