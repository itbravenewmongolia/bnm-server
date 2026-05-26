import { OBJECT_TYPES } from "../../constant/OBJECT_TYPES";
import { PAYMENT_STATUS } from "../../constant/PAYMENT_STATUS";
import { TRANSACTION_TYPES } from "../../constant/TRANSACTION_TYPES";
import { IBooking } from "../../model/Booking";
import { IInvoice } from "../../model/Invoice";
import { IMerchant } from "../../model/Merchant";
import { Payment } from "../../model/Payment";
import { IProperty } from "../../model/Property";
import { IUser } from "../../model/User";
import { setPaidBookingStatus } from "../bookings/set-paid-status";
import { confirmInvoice } from "../invoices/confirm";
import { createTransaction } from "../transactions/create";

export const confirmPayment = async (paymentId: string) => {
  const payment = await Payment.findById(paymentId)
    .populate([{
      path: "user",
      model: "User"
    }, {
      path: "invoice",
      model: "Invoice"
    }, {
      path: "booking",
      model: "Booking"
    }, {
      path: "bookings",
      model: "Booking"
    }, {
      path: "property",
      model: "Property"
    }, {
      path: "merchant",
      model: "Merchant"
    }]);

  if (!payment) {
    return;
  }

  if (payment.status === PAYMENT_STATUS.PAID.code) {
    return;
  }

  await payment.set({
    status: PAYMENT_STATUS.PAID.code,
    statusDate: new Date()
  }).save();

  const invoice = payment.invoice as IInvoice;

  await confirmInvoice(invoice.id);

  const user = payment.user as IUser;

  const merchant = payment.merchant as IMerchant;
  const property = payment.property as IProperty | null;
  const bookings = payment.bookings && payment.bookings.length > 0
    ? payment.bookings as IBooking[]
    : payment.booking
      ? [payment.booking as IBooking]
      : [];

  await createTransaction({
    type: TRANSACTION_TYPES.BOOKING,
    paymentMethod: payment.method,
    objectType: OBJECT_TYPES.PAYMENT,
    object: payment.id,
    user: user.id,
    merchant: merchant.id,
    amount: payment.amount,
    description: property
      ? `${payment.description} | PROPERTY ${property.name} | USER ${user.firstName}`
      : `${payment.description} | USER ${user.firstName}`,
    debitBankCode: invoice.beneficiaryBankCode,
    debitBankBranch: invoice.beneficiaryBankBranch,
    debitBankAccountName: invoice.beneficiaryAccountName,
    debitBankAccountNumber: invoice.beneficiaryAccountNumber,
    debitBankAccountCurrency: invoice.beneficiaryAccountCurrency,
    search: property
      ? `${property.name} ${user.firstName} ${merchant.name}`
      : `${user.firstName} ${merchant.name} ${bookings.map((row) => row.code).join(" ")}`
  });

  for (const row of bookings) {
    await setPaidBookingStatus(row.id);
  }

  return payment;
};
