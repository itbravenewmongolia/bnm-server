import { PAYMENT_STATUS } from "../../constant/PAYMENT_STATUS";
import { Booking } from "../../model/Booking";
import { IInvoice } from "../../model/Invoice";
import { Payment } from "../../model/Payment";
import { User } from "../../model/User";

export const createPayment = async (invoice: IInvoice, paymentMethod: string) => {
  const bookings = invoice.bookings && invoice.bookings.length > 0
    ? await Booking.find({
      _id: {
        $in: invoice.bookings
      }
    })
    : invoice.booking
      ? await Booking.find({
        _id: invoice.booking
      })
      : [];

  const booking = bookings[0];

  const user = await User.findById(booking?.user);

  const search = booking && user
    ? `${user.firstName} ${user.lastName} ${bookings.map((row) => row.search).join(" ")}`
    : "";

  const payment = await new Payment({
    user: invoice.user,
    method: paymentMethod,
    invoice: invoice,
    currency: invoice.currency,
    description: `Booking ${invoice.description}`,
    amount: invoice.amount,
    status: PAYMENT_STATUS.PENDING.code,
    statusDate: new Date(),
    booking: booking,
    bookings: bookings,
    merchant: booking?.merchant,
    property: bookings.length === 1 ? booking?.property : undefined,
    propertyVersion: bookings.length === 1 ? booking?.propertyVersion : undefined,
    search: search
  }).save();

  return payment;
};
