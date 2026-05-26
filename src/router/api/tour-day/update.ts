import { NextFunction, Router } from "express";
import Joi from "joi";
import { ObjectId } from "../../../helpers";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { TourActivities } from "../../../model/TourActivities";
import { TourDay } from "../../../model/TourDay";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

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
  beautifulPlaces: Joi.array().items(Joi.string().optional().allow(null, "")),
  tourActivities: Joi.array().items(Joi.string().optional().allow(null, "")),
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
  breakFast?: string;
  lunch?: string;
  dinner?: string;
  overNight?: string;
  tourActivities: string[];
  beautifulPlaces: string[];
  que: {
    sort: number;
    field: string;
    index: number;
  }[]
};

export const tourDayUpdateRouter = Router().put("/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const {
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
    tourActivities: rawActivities,
    beautifulPlaces: rawBeautifulPlaces,
    que
  } = req.body as IBody;

  let tourDay = await TourDay.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tourDay) {
    return next(new ValidationError("Ангилал олдсонгүй."));
  }

  let tourActivities: string[] | [] = [];
  for ( const activity of rawActivities ) {
    const data = await TourActivities.findById( activity );
    if ( !data ) {
      return next(new ValidationError( "Oлдсонгүй."));
    }
    tourActivities = [ ...tourActivities, activity]
  }

  let beautifulPlaces: string[] | [] = [];
  for ( const beautifulPlace of rawBeautifulPlaces ) {
    const data = await BeautifulPlace.findById( beautifulPlace );
    if ( !data ) {
      return next(new ValidationError( "Үзэсгэлэнт газар олдсонгүй."));
    }
    beautifulPlaces = [ ...beautifulPlaces, beautifulPlace]
  }
  // NOTE: must be initialized; otherwise spreading (...queData) throws "is not iterable"
  const queData: any[] = [];
  for (const per of (que ?? [])) {
    const fieldName = per.field as keyof IBody;
    const index = per.index;

    const targetData = (req.body as IBody)[fieldName];
    let tourActivities = null;
    let beautifulPlaces = null;
    let name = targetData;
    if (Array.isArray(targetData) && fieldName === "tourActivities") {
      const specificValue = targetData[index];
      console.log(`Талбар: ${fieldName}, Индекс: ${index}, Утга: ${specificValue}`);
      const activity = await TourActivities.findById(specificValue);
      if ( !activity ) {
        return next( new ValidationError( "Алдаа гарлаа"))
      }
      tourActivities = specificValue;
      name = activity.name
    }
    if (Array.isArray(targetData) && fieldName === "beautifulPlaces") {
      const specificValue = targetData[index];
      console.log(`Талбар: ${fieldName}, Индекс: ${index}, Утга: ${specificValue}`);
      const beautifulPlace = await BeautifulPlace.findById(specificValue)
      if ( !beautifulPlace ) {
        return next( new ValidationError("Алдаа гарлаа"))
      }
      beautifulPlaces = specificValue;
      name = beautifulPlace.name
    }
    const objectData = {
      sort: per.sort,
      field: per.field,
      name : name,
      tourActivities: tourActivities,
      beautifulPlaces: beautifulPlaces
    }
    queData.push(objectData);
  }

  tourDay = await tourDay.set({
    name,
    dayName,
    description,
    travelDistance,
    travelHour,
    travelMinutes,
    beautifulPlaces,
    breakFast,
    lunch,
    dinner,
    overNight,
    tourActivities,
    que: queData
  }).save();

  res.json(tourDay);
});

export const apiTourDayUpdate: IApi = {
  uri: "/api/tour-day/:id",
  method: "PUT",
  body: {
    name: "string",
    dayName: "string",
    travelDistance: "number",
    travelHour: "number",
    travelMinutes: "number",
    breakFast: "string",
    lunch: "string",
    dinner: "string",
    overNight: "string",
    tourActivities: "string[]",
    beautifulPlaces: "string[]",
    description: "string",
    sort: "number",
    que: "object[]",
  },
  response: "ITourDay",
  description: "tour day update api",
  validations: ["Check admin", "check id"]
};