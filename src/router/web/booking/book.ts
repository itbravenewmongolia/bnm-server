import { NextFunction, Router } from "express";
import { setCancelledBookingStatus } from "../../../utils/bookings/set-cancelled-status";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { getAmount, getDatesBetween } from "../../../utils/get-amount";
import { validate } from "../../../middlewares/validate.middleware";
import { PROPERTY_STATUS } from "../../../constant/PROPERTY_STATUS";
import { PropertyCalendar } from "../../../model/PropertyCalendar";
import { BOOKING_STATUS } from "../../../constant/BOOKING_STATUS";
import { getDateDiff } from "../../../utils/get-date-diff";
import { CODE_TYPES } from "../../../constant/CODE_TYPES";
import { IApi } from "../../pub/documentation/get-apis";
import { Property } from "../../../model/Property";
import { getCode } from "../../../utils/get-code";
import { Booking } from "../../../model/Booking";
import Joi from "joi";

const schema = Joi.object({
  property: Joi.string().required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().required(),
});

type IBody = {
  property: string,
  startDate: Date,
  endDate: Date,
}

export const bookingBookRouter = Router().post("/", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    property: propertyId,
  }: IBody = req.body;

  const {
    startDate,
    endDate
  }: IBody = req.body;

  const property = await Property.findOne({
    deletedAt: null,
    _id: propertyId,
    isActive: true,
    isAdminActive: true,
    status: PROPERTY_STATUS.CONFIRMED.code
  }).populate([{
    path: "merchant",
    model: "User",
  }]);

  if (!property) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  if (new Date(startDate) >= new Date(endDate)) {
    return next(new ValidationError("Захиалах өдрийн алдаа."));
  }

  const unavailableCalendar = await PropertyCalendar.findOne({
    property: property,
    date: {
      $gte: new Date(startDate),
      $lt: new Date(endDate)
    }
  });

  if (unavailableCalendar) {
    return next(new ValidationError("Энэ өдрүүдэд захиалах боломжгүй."));
  }

  const code = "B" + await getCode(CODE_TYPES.BOOKING);

  const days = getDateDiff(startDate, endDate);

  const { amount, discount, totalAmount } = await getAmount(property, startDate, endDate);

  const now = new Date();

  const deadline = new Date(now);

  deadline.setHours(now.getHours() + 1);

  const booking = await new Booking({
    property: property,
    propertyVersion: property.propertyVersion,
    user: req.user,
    code: code,
    days: days,
    amount: amount,
    totalAmount: totalAmount,
    discount: discount,
    startDate: startDate,
    endDate: endDate,
    status: BOOKING_STATUS.PENDING.code,
    statusDate: new Date(),
    deadline: deadline,
    merchant: property.merchant,
    search: `${code} ${property.name}`
  }).save();

  const dates = getDatesBetween(startDate, endDate);

  for (const date of dates) {
    const calendar = await PropertyCalendar.findOne({
      property: property,
      date: date
    });

    if (calendar) {
      await calendar.set({
        booking: booking,
      }).save();
    } else {
      await new PropertyCalendar({
        property: booking.property,
        merchant: booking.merchant,
        date: date,
        booking: booking,
      }).save();
    }
  }

  setTimeout(async () => {
    const pendingBooking = await Booking.findById(booking._id);

    if (pendingBooking && pendingBooking.status !== BOOKING_STATUS.PAID.code) {
      await setCancelledBookingStatus(pendingBooking.id);
    }

  }, 60 * 60 * 1000);

  res.status(200).json(booking);
})

export const appBookingBook: IApi = {
  uri: "/app/bookings",
  method: "POST",
  response: "IBooking",
  description: "App user book property",
  validations: ["Check user"]
}