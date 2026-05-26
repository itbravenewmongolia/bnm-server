import { CODE_TYPES } from "../../constant/CODE_TYPES";
import { INVOICE_STATUS } from "../../constant/INVOICE_STATUS";
import INVOICE_TEMPLATES from "../../constant/INVOICE_TEMPLATES";
import { OBJECT_TYPES } from "../../constant/OBJECT_TYPES";
import { IBooking } from "../../model/Booking";
import { IInvoice, Invoice } from "../../model/Invoice";
import { IUser } from "../../model/User";
import { getCode } from "../get-code";

export const createInvoice = async (data: {
  booking?: IBooking,
  bookings?: IBooking[],
  user: IUser,
}): Promise<IInvoice> => {
  const bookings = data.bookings && data.bookings.length > 0
    ? data.bookings
    : data.booking
      ? [data.booking]
      : [];

  if (bookings.length === 0) {
    throw new Error("Захиалга олдсонгүй.");
  }

  const primaryBooking = bookings[0];
  const amount = bookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
  const description = bookings.map((booking) => booking.code).join(", ");
  const code = "I" + await getCode(CODE_TYPES.INVOICE);

  const invoice = await new Invoice({
    code: code,
    name: "Booking Ger",
    senderName: INVOICE_TEMPLATES.BOOKING.senderName,
    receiverName: `${data.user.firstName} ${data.user.lastName}`,
    user: data.user,
    templateCode: INVOICE_TEMPLATES.BOOKING.code,
    objectType: OBJECT_TYPES.BOOKING,
    object: primaryBooking.id,
    hasBeneficiaryAccount: true,
    beneficiaryBankCode: INVOICE_TEMPLATES.BOOKING.beneficiaryBankCode,
    beneficiaryBankBranch: INVOICE_TEMPLATES.BOOKING.beneficiaryBankBranch,
    beneficiaryAccountName: INVOICE_TEMPLATES.BOOKING.beneficiaryAccountName,
    beneficiaryAccountNumber: INVOICE_TEMPLATES.BOOKING.beneficiaryAccountNumber,
    beneficiaryAccountCurrency: INVOICE_TEMPLATES.BOOKING.beneficiaryAccountCurrency,
    amount: amount,
    currency: INVOICE_TEMPLATES.BOOKING.beneficiaryAccountCurrency,
    description: description,
    status: INVOICE_STATUS.PENDING.code,
    statusDate: new Date(),
    booking: primaryBooking,
    bookings: bookings
  }).save();

  return invoice;
};
