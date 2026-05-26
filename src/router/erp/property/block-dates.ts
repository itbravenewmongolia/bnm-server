import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { validate } from "../../../middlewares/validate.middleware";
import { PropertyCalendar } from "../../../model/PropertyCalendar";
import { getDatesBetween } from "../../../utils/get-amount";
import { IApi } from "../../pub/documentation/get-apis";
import { Property } from "../../../model/Property";
import { Merchant } from "../../../model/Merchant";
import { ObjectId } from "../../../helpers";
import Joi from "joi";

const schema = Joi.object({
  startDate: Joi.date().required().messages({
    "date.base": "Эхлэх огноо нь огноо байх ёстой",
    "any.required": "Эхлэх огноо оруулах шаардлагатай",
  }),
  endDate: Joi.date().required().messages({
    "date.base": "Дуусах огноо нь огноо байх ёстой",
    "any.required": "Дуусах огноо оруулах шаардлагатай",
  }),
  merchant: Joi.string().required().messages({
    "string.base": "Мерчант нь текст байх ёстой",
    "any.required": "Мерчант оруулах шаардлагатай",
  }),
  property: Joi.string().required().messages({
    "string.base": "Өмч нь текст байх ёстой",
    "any.required": "Өмч оруулах шаардлагатай",
  }),
  isBlocked: Joi.boolean().optional().default(true).messages({
    "boolean.base": "Блоклосон утга нь boolean байх ёстой",
  }),
});

type IBody = {
  startDate: Date;
  endDate: Date;
  property: string;
  merchant: string;
  isBlocked?: boolean;
}

export const propertyBlockDatesRouter = Router().put("/block-dates", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { startDate, endDate, property: pId, merchant: mId, isBlocked = true }: IBody = req.body;

  if (new Date(startDate) >= new Date(endDate)) {
    return next(new ValidationError("Эхлэх огноо дуусах огнооноос өмнө байх ёстой."));
  }
  const merchant = await Merchant.findOne({
    _id: ObjectId(mId),
    deletedAt: null,
  });

  if (!merchant) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  const property = await Property.findOne({
    _id: ObjectId(pId),
    merchant: merchant._id,
    deletedAt: null,
  });

  if (!property) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  const dates = getDatesBetween(startDate, endDate);

  for (const date of dates) {
    const calendar = await PropertyCalendar.findOne({
      property: property._id,
      date,
      deletedAt: null,
    });

    if (isBlocked) {
      if (calendar?.booking) {
        return next(new ValidationError("Эдгээр аль нэг өдрүүдэд захиалагдсан байна."));
      }

      if (calendar) {
        await calendar.set({
          type: "BLOCKED",
        }).save();
      } else {
        await new PropertyCalendar({
          type: "BLOCKED",
          property: property._id,
          merchant: merchant._id,
          date,
        }).save();
      }
    } else if (calendar && !calendar.booking && calendar.type === "BLOCKED") {
      await calendar.deleteOne();
    }
  }

  const calendars = await PropertyCalendar.find({
    property: property._id,
    deletedAt: null,
  }).sort({ date: 1 });

  res.status(200).json({
    success: true,
    calendars,
  });
});

export const appPropertyBlockDates: IApi = {
  uri: "/app/properties/:id/block-dates",
  method: "PUT",
  body: {
    startDate: "date",
    endDate: "date",
    isBlocked: "boolean",
  },
  response: {
    success: "boolean",
    calendars: "IPropertyCalendar[]",
  },
  description: "Block or unblock property booking dates",
  validations: ["Check user"]
}
