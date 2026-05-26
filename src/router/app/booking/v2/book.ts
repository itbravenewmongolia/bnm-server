import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../../middlewares/user-auth";
import { NotfoundError, ValidationError } from "../../../../utils/error-handlers";
import { validate } from "../../../../middlewares/validate.middleware";
import { PROPERTY_STATUS } from "../../../../constant/PROPERTY_STATUS";
import { BOOKING_STATUS } from "../../../../constant/BOOKING_STATUS";
import { PropertyCalendar } from "../../../../model/PropertyCalendar";
import { getDateDiff } from "../../../../utils/get-date-diff";
import { CODE_TYPES } from "../../../../constant/CODE_TYPES";
import { IApi } from "../../../pub/documentation/get-apis";
import { getAmount } from "../../../../utils/get-amount";
import { syncBookingToErp } from "../../../../utils/service/booking-sync";
import { getCode } from "../../../../utils/get-code";
import { Property } from "../../../../model/Property";
import { Booking } from "../../../../model/Booking";
import { BookingItem } from "../../../../model/BookingItem";
import mongoose, { Types } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  property: Joi.array()
    .items(
      Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
    )
    .min(1)
    .required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().required(),
  phone: Joi.string().optional(),
});

type IBody = {
  property: string[];
  startDate: Date;
  endDate: Date;
  phone?: string;
};

const toUtcStartOfDay = (value: Date | string) => {
  const d = new Date(value);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

const getDatesBetweenExclusive = (start: Date | string, end: Date | string): Date[] => {
  const result: Date[] = [];
  let current = toUtcStartOfDay(start);
  const endDate = toUtcStartOfDay(end);

  while (current < endDate) {
    result.push(new Date(current));
    current = new Date(current);
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return result;
};

export const bookingBookRouter = Router().post("/v2/book", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const session = await mongoose.startSession();

  try {
    const {
      property: propertyIds,
      startDate,
      endDate,
      phone,
    }: IBody = req.body;

    const normalizedStartDate = toUtcStartOfDay(startDate);
    const normalizedEndDate = toUtcStartOfDay(endDate);

    if (normalizedStartDate >= normalizedEndDate) {
      throw new ValidationError("Эхлэх огноо дуусах огнооноос өмнө байх ёстой.");
    }

    const uniquePropertyIds = [...new Set(propertyIds)].map((id) => new Types.ObjectId(id));

    const dates = getDatesBetweenExclusive(normalizedStartDate, normalizedEndDate);

    if (!dates.length) {
      throw new ValidationError("Захиалгын хоног буруу байна.");
    }

    const days = getDateDiff(normalizedStartDate, normalizedEndDate);

    const now = new Date();
    const deadline = new Date(now.getTime() + 60 * 60 * 1000);

    const baUser = req.user as any;
    const guestName = baUser ? [baUser.lastName, baUser.firstName].filter(Boolean).join(" ") || null : null;
    const guestPhone = phone ?? baUser?.phone ?? null;
    const guestEmail = baUser?.email ?? null;

    let createdBooking: any = null;
    let syncItems: import("../../../../utils/service/booking-sync").BookingSyncItem[] = [];

    await session.withTransaction(async () => {
      const properties = await Property.find({
        deletedAt: null,
        _id: { $in: uniquePropertyIds },
        isActive: true,
        isAdminActive: true,
        status: PROPERTY_STATUS.CONFIRMED.code,
      })
        .populate([
          {
            path: "merchant",
            model: "Merchant",
          },
        ])
        .session(session);

      if (properties.length !== uniquePropertyIds.length) {
        throw new NotfoundError("Гэр олдсонгүй.");
      }

      const merchantIds = [...new Set(properties.map((p: any) => String(p.merchant?._id || p.merchant)))];
      if (merchantIds.length > 1) {
        throw new ValidationError("Нэг захиалгаар зөвхөн нэг merchant-ийн property захиална.");
      }

      const existingCalendars = await PropertyCalendar.find({
        property: { $in: uniquePropertyIds },
        date: {
          $gte: normalizedStartDate,
          $lt: normalizedEndDate,
        },
      }).session(session);

      if (existingCalendars.length > 0) {
        throw new ValidationError("Энэ өдрүүдэд захиалах боломжгүй.");
      }

      const bookingCode = "B" + await getCode(CODE_TYPES.BOOKING);
      const bookingItems = [];
      let amount = 0;
      let discount = 0;
      let totalAmount = 0;
      const searchParts = [bookingCode];

      for (let i = 0; i < properties.length; i++) {
        const property = properties[i];
        const itemCode = `${bookingCode}-${i + 1}`;
        const priceDetail = await getAmount(
          property,
          normalizedStartDate,
          normalizedEndDate
        );

        amount += priceDetail.amount;
        discount += priceDetail.discount;
        totalAmount += priceDetail.totalAmount;
        searchParts.push(property.name);

        bookingItems.push({
          property: property._id,
          propertyVersion: property.propertyVersion,
          user: req.user,
          code: itemCode,
          days,
          amount: priceDetail.amount,
          totalAmount: priceDetail.totalAmount,
          discount: priceDetail.discount,
          currency: "MNT",
          startDate: normalizedStartDate,
          endDate: normalizedEndDate,
          status: BOOKING_STATUS.PENDING.code,
          statusDate: now,
          paymentStatus: "PENDING",
          deadline,
          merchant: property.merchant,
          guestName,
          guestPhone,
          guestEmail,
          search: `${bookingCode} ${itemCode} ${property.name}`,
        });
      }

      const cancellationPolicy = (properties[0] as any).cancellationPolicy ?? null;

      const booking = await new Booking({
        user: req.user,
        code: bookingCode,
        itemCount: bookingItems.length,
        days,
        amount,
        totalAmount,
        discount,
        currency: "MNT",
        startDate: normalizedStartDate,
        endDate: normalizedEndDate,
        status: BOOKING_STATUS.PENDING.code,
        statusDate: now,
        paymentStatus: "PENDING",
        deadline,
        merchant: properties[0].merchant,
        search: searchParts.join(" "),
        guestPhone,
        cancellationPolicy,
      }).save({ session });

      const insertedBookingItems = await BookingItem.insertMany(bookingItems.map((item) => ({
        ...item,
        booking: booking._id,
      })), { session });

      const calendarDocs = [];

      for (let i = 0; i < properties.length; i++) {
        const property = properties[i];
        const bookingItem = insertedBookingItems[i];

        for (const date of dates) {
          calendarDocs.push({
            type: "BOOKING",
            property: property._id,
            merchant: property.merchant,
            date,
            booking: booking._id,
            bookingItem: bookingItem._id,
          });
        }
      }

      if (calendarDocs.length > 0) {
        await PropertyCalendar.insertMany(calendarDocs, { session });
      }

      syncItems = insertedBookingItems.map((bookingItem: any, i: number) => {
        const merchant = properties[i].merchant;
        return {
          property: String(properties[i]._id),
          propertyVersion: bookingItem.propertyVersion ? String(bookingItem.propertyVersion) : null,
          merchant: typeof merchant === "string" ? merchant : String(merchant._id),
          booking: String(booking._id),
          bookingItem: String(bookingItem._id),
          dates,
          user: baUser ? String(baUser._id ?? baUser) : null,
          guestName,
          guestPhone,
          guestEmail,
          code: bookingItem.code,
          days: bookingItem.days,
          amount: bookingItem.amount,
          totalAmount: bookingItem.totalAmount,
          discount: bookingItem.discount,
          currency: bookingItem.currency,
          startDate: bookingItem.startDate,
          endDate: bookingItem.endDate,
          status: bookingItem.status,
          statusDate: bookingItem.statusDate,
          deadline: bookingItem.deadline,
          search: bookingItem.search,
          cancellationPolicy,
        };
      });

      createdBooking = booking;
    });

    const responseBooking = await Booking.findById(createdBooking._id)
      .populate([{
        path: "items",
        model: "BookingItem",
        populate: [{
          path: "propertyVersion",
          model: "PropertyVersion",
          populate: [{
            path: "merchant",
            model: "Merchant",
          }, {
            path: "images",
            model: "Image"
          }, {
            path: "mainImage",
            model: "Image"
          }, {
            path: "tags",
            model: "PropertyTag"
          }]
        }, {
          path: "merchant",
          model: "Merchant",
        }]
      }]);

    syncBookingToErp(syncItems).catch((err) => console.error("[sync] booking sync failed:", err?.message ?? err));

    res.status(200).json(responseBooking);
  } catch (error: any) {

    if (error?.code === 11000) {
      return next(new ValidationError("Энэ өдрүүдэд захиалах боломжгүй."));
    }

    return next(error);
  } finally {
    await session.endSession();
  }
}
);

export const appBookingBook: IApi = {
  uri: "/v2/book",
  method: "POST",
  response: "IBooking",
  description: "App user book property",
  validations: ["Check user"],
};
