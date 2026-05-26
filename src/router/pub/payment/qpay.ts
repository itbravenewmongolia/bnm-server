import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { getQpayPayment } from "../../../utils/payments/qpay";
import { Payment } from "../../../model/Payment";
import { PAYMENT_STATUS } from "../../../constant/PAYMENT_STATUS";
import { setCancelledBookingStatus } from "../../../utils/bookings/set-cancelled-status";
import { IInvoice } from "../../../model/Invoice";
import { INVOICE_STATUS } from "../../../constant/INVOICE_STATUS";
import { IUser } from "../../../model/User";
import { IProperty } from "../../../model/Property";
import { createTransaction } from "../../../utils/transactions/create";
import { TRANSACTION_TYPES } from "../../../constant/TRANSACTION_TYPES";
import { OBJECT_TYPES } from "../../../constant/OBJECT_TYPES";
import { IBooking } from "../../../model/Booking";
import { BOOKING_STATUS } from "../../../constant/BOOKING_STATUS";
import { IMerchant } from "../../../model/Merchant";

export const paymentQpayRouter = Router().get("/qpay", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const qpayPaymentId = req.query.qpay_payment_id as string;

    const qpayPayment = await getQpayPayment(qpayPaymentId);

    const qpayInvoiceId = qpayPayment.object_id;

    const payment = await Payment.findOne({
      qpayInvoiceId: qpayInvoiceId
    }).populate([{
      path: "user",
      model: "User"
    }, {
      path: "booking",
      model: "Booking"
    }, {
      path: "bookings",
      model: "Booking"
    }, {
      path: "invoice",
      model: "Invoice"
    }, {
      path: "property",
      model: "Property"
    }, {
      path: "propertyVersion",
      model: "PropertyVersion"
    }, {
      path: "merchant",
      model: "Merchant"
    }]);

    if (!payment) {
      res.status(200).json({
        success: true
      });

      return;
    }

    if (payment.status === PAYMENT_STATUS.PAID.code) {
      res.json({
        success: true
      });

      return;
    }

    if (qpayPayment.payment_status !== "PAID") {
      const bookings = payment.bookings && payment.bookings.length > 0
        ? payment.bookings as IBooking[]
        : payment.booking
          ? [payment.booking as IBooking]
          : [];

      for (const booking of bookings) {
        await setCancelledBookingStatus((booking as IBooking).id);
      }

      res.json({
        success: true
      });

      return;
    }

    await payment.set({
      status: PAYMENT_STATUS.PAID.code,
      statusDate: new Date()
    }).save();

    const invoice = payment.invoice as IInvoice;

    await invoice.set({
      status: INVOICE_STATUS.PAID.code,
      statusDate: new Date()
    }).save();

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

    for (const booking of bookings) {
      await (booking as IBooking).set({
        status: BOOKING_STATUS.PAID.code,
        statusDate: new Date()
      }).save();
    }

    res.status(200).json({
      success: true
    });
  } catch (err) {
    next(err);
  }
});
