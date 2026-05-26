import { BOOKING_STATUS } from "../../constant/BOOKING_STATUS";
import { OBJECT_TYPES } from "../../constant/OBJECT_TYPES";
import { PAYMENT_METHOD_TYPES } from "../../constant/PAYMENT_METHOD_TYPES";
import { TRANSACTION_TYPES } from "../../constant/TRANSACTION_TYPES";
import { Booking } from "../../model/Booking";
import { CancelRequest } from "../../model/CancelRequest";
import { IMerchant } from "../../model/Merchant";
import { IProperty } from "../../model/Property";
import { BookingItem, IBookingItem } from "../../model/BookingItem";
import { PropertyCalendar } from "../../model/PropertyCalendar";
import { IUser } from "../../model/User";
import { syncBookingCancelToErp } from "../service/booking-sync";
import { getDatesBetween } from "../get-amount";
import { cancelPayment } from "../payments/cancel";
import { createTransaction } from "../transactions/create";

export const setCancelledBookingStatus = async (bookingId: string) => {
  const booking = await Booking.findById(bookingId)
    .populate([{
      path: "property",
      model: "Property"
    }, {
      path: "user",
      model: "User"
    }, {
      path: "merchant",
      model: "Merchant"
    }, {
      path: "propertyVersion",
      model: "PropertyVersion"
    }, {
      path: "items",
      model: "BookingItem",
      populate: [{
        path: "property",
        model: "Property"
      }]
    }]);

  if (!booking) {
    return;
  }

  if (booking.status === BOOKING_STATUS.CANCELED.code) {
    return;
  }

  const oldStatus = booking.status;

  await booking.set({
    status: BOOKING_STATUS.CANCELED.code,
    statusDate: new Date(),
    paymentStatus: oldStatus === BOOKING_STATUS.PAID.code
      ? BOOKING_STATUS.PAID.code
      : BOOKING_STATUS.CANCELED.code
  }).save();

  const items = ((booking as any).items || []) as IBookingItem[];

  if (items.length > 0) {
    await BookingItem.updateMany({
      booking: booking._id
    }, {
      status: BOOKING_STATUS.CANCELED.code,
      statusDate: new Date(),
      paymentStatus: oldStatus === BOOKING_STATUS.PAID.code
        ? BOOKING_STATUS.PAID.code
        : BOOKING_STATUS.CANCELED.code
    });

    for (const item of items) {
      const dates = getDatesBetween(item.startDate, item.endDate);

      for (const date of dates) {
        await PropertyCalendar.deleteMany({
          booking: booking._id,
          bookingItem: item._id,
          property: item.property,
          date: date
        });
      }
    }
  } else if (booking.property) {
    const dates = getDatesBetween(booking.startDate, booking.endDate);
    const property = booking.property as IProperty;

    for (const date of dates) {
      const calendar = await PropertyCalendar.findOne({
        date: date,
        property: property
      });

      if (calendar) {
        await calendar.deleteOne();
      }
    }
  }

  const user = booking.user as IUser;

  const merchant = booking.merchant as IMerchant;
  const propertyNames = items.length > 0
    ? items
      .map((item) => {
        const property = item.property as IProperty;
        return property?.name;
      })
      .filter(Boolean)
      .join(", ")
    : (booking.property as IProperty | undefined)?.name || "";

  if (oldStatus === BOOKING_STATUS.PAID.code) {
    const cancelRequest = await CancelRequest.findOne({
      booking: booking._id,
    }).sort({ createdAt: -1 });

    await createTransaction({
      type: TRANSACTION_TYPES.REFUND,
      paymentMethod: PAYMENT_METHOD_TYPES.BANK_ACCOUNT,
      objectType: OBJECT_TYPES.BOOKING,
      object: booking.id,
      user: user.id,
      merchant: merchant.id,
      amount: booking.totalAmount,
      description: `REFUND ${booking.code} | PROPERTY ${propertyNames} | USER ${user.firstName}`,
      creditBankCode: cancelRequest?.bankCode ?? undefined,
      creditBankAccountName: cancelRequest?.bankAccountName ?? undefined,
      creditBankAccountNumber: cancelRequest?.bankAccountNumber ?? undefined,
      creditBankAccountCurrency: "MNT",
      search: `${propertyNames} ${user.firstName} ${merchant.name}`
    });
  }

  syncBookingCancelToErp(bookingId).catch((err) => console.error("[sync] booking cancel sync failed:", err));

  if (booking.payment) {
    await cancelPayment(booking.payment.toString());
  }
};
