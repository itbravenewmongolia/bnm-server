import { qpayRequest } from "../../3dparty/qpay";
import { IInvoice } from "../../model/Invoice";
import { IPayment } from "../../model/Payment";

export const createInvoiceQpay = async (payment: IPayment) => {
  const accessToken = await qpayRequest.getToken();

  if (!accessToken) {
    console.log("qpay token null")
    return null;
  }

  const invoice = await qpayRequest.createInvoice({
    invoiceId: (payment.invoice as IInvoice).id,
    description: payment.description,
    amount: payment.amount
  }, accessToken);

  await payment.set({
    qpayInvoiceId: invoice.invoice_id
  }).save();

  return invoice;
};

export const checkQpayInvoice = async (invoiceId: string) => {
  const accessToken = await qpayRequest.getToken();

  if (!accessToken) {
    return null;
  }

  const invoice = await qpayRequest.checkPayment(invoiceId, accessToken);

  const invoiceRows = invoice.rows as any[];

  const payment = invoiceRows[0];

  return payment;
};

export const getQpayPayment = async (paymentId: string) => {
  const accessToken = await qpayRequest.getToken();

  if (!accessToken) {
    return null;
  }

  const payment = await qpayRequest.getPayment(paymentId, accessToken);

  return payment;
};