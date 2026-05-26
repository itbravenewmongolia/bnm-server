import { INVOICE_STATUS } from "../../constant/INVOICE_STATUS";
import { Invoice } from "../../model/Invoice";

export const confirmInvoice = async (invoiceId: string, confirmUser?: string, confirmUserName?: string) => {
  const invoice = await Invoice.findById(invoiceId);

  if (!invoice) {
    return ;
  }

  if (invoice.status === INVOICE_STATUS.PAID.code) {
    return ;
  }

  if (invoice.status === INVOICE_STATUS.CANCELED.code) {
    return ;
  }

  await invoice.set({
    status         : INVOICE_STATUS.PAID.code,
    statusDate     : new Date(),
    confirmUser    : confirmUser,
    confirmUserName: confirmUserName
  }).save();

  return invoice;
};