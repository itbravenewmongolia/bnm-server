import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { IApi } from "../../pub/documentation/get-apis";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { Property } from "../../../model/Property";
import { PROPERTY_STATUS } from "../../../constant/PROPERTY_STATUS";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { getAmount } from "../../../utils/get-amount";
import { PropertyCalendar } from "../../../model/PropertyCalendar";
import { getDateDiff } from "../../../utils/get-date-diff";

const schema = Joi.object({
  property   : Joi.string().required(),
  startDate  : Joi.date().required(),
  endDate    : Joi.date().required(),
});

export const bookingGetPriceDetailRouter = Router().get("/price/detail", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    property: propertyId,
  } = req.query as {
    property: string,
  };

  const {
    startDate,
    endDate
  } = req.query as {
    startDate: string,
    endDate: string,
  };

  const property = await Property.findOne({
    deletedAt    : null,
    _id          : propertyId,
    isActive     : true,
    isAdminActive: true,
    status       : PROPERTY_STATUS.CONFIRMED.code
  });

  if (!property) {
    return next(new NotfoundError("Гэр олдсонгүй.")); 
  }

  if (new Date(startDate) >= new Date(endDate)) {
    return next(new ValidationError("Захиалах өдрийн алдаа."));
  }

  const unavailableCalendar = await PropertyCalendar.findOne({
    property         : property,
    date: {
      $gte: new Date(startDate),
      $lt : new Date(endDate)
    }
  });

  if (unavailableCalendar) {
    return next(new ValidationError("Энэ өдрүүдэд захиалах боломжгүй."));
  }

  const days = getDateDiff(new Date(startDate), new Date(endDate));

  const { amount, discount, totalAmount } = await getAmount(property, new Date(startDate), new Date(endDate));

  res.status(200).json({
    days       : days, // niit udur
    amount     : amount, // niit dun
    discount   : discount, // hymdral
    totalAmount: totalAmount, // etssiin dun
  });
})

export const appBookingGetPriceDetail: IApi = {
  uri: "/app/bookings/price/detail",
  method: "GET",
  response: {
    days       : "number",
    amount     : "number", 
    discount   : "number", 
    totalAmount: "number", 
  },
  description: "App user get booking price detail",
  validations: ["Check user"]
}