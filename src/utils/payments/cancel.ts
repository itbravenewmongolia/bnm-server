import { PAYMENT_STATUS } from "../../constant/PAYMENT_STATUS";
import { Payment } from "../../model/Payment";
import { cancelInvoice } from "../invoices/cancel";

export const cancelPayment = async (paymentId: string) => {
  const payment = await Payment.findById(paymentId);

  if (!payment) {
    return ;
  }

  if (payment.status === PAYMENT_STATUS.CANCELED.code) {
    return ;
  }

  await payment.set({
    status    : PAYMENT_STATUS.CANCELED.code,
    statusDate: new Date()
  }).save();

  await cancelInvoice(payment.invoice.toString());
};