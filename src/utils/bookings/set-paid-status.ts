import { BOOKING_STATUS } from "../../constant/BOOKING_STATUS";
import { Booking } from "../../model/Booking";
import { BookingItem } from "../../model/BookingItem";
import { syncBookingStatusToErp } from "../service/booking-sync";

export const setPaidBookingStatus = async (bookingId: string) => {
  const booking = await Booking.findById(bookingId)
    .populate([{
      path: "user",
      model: "User"
    }, {
      path: "merchant",
      model: "Merchant"
    }, {
      path: "propertyVersion",
      model: "PropertyVersion"
    }]);

  if (!booking) {
    return;
  }

  if (booking.status === BOOKING_STATUS.PAID.code) {
    return;
  }

  await booking.set({
    status: BOOKING_STATUS.PAID.code,
    statusDate: new Date(),
    paymentStatus: BOOKING_STATUS.PAID.code
  }).save();

  const paidStatusDate = new Date();

  await BookingItem.updateMany({
    booking: booking._id
  }, {
    status: BOOKING_STATUS.PAID.code,
    statusDate: paidStatusDate,
    paymentStatus: BOOKING_STATUS.PAID.code
  });

  syncBookingStatusToErp(booking.id, BOOKING_STATUS.PAID.code, paidStatusDate).catch(() => { });
};
