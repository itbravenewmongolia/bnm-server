import { INVOICE_STATUS } from "../../constant/INVOICE_STATUS";
import { Invoice } from "../../model/Invoice";
import { ValidationError } from "../error-handlers";

export const cancelInvoice = async (invoiceId: string, cancelUser?: string, cancelUserName?: string) => {
  const invoice = await Invoice.findById(invoiceId);

  if (!invoice) {
    return;
  }

  if (invoice.status === INVOICE_STATUS.CANCELED.code) {
    return invoice;
  }

  if (![INVOICE_STATUS.PENDING.code, INVOICE_STATUS.PAID.code].includes(invoice.status)) {
    throw new ValidationError("Нэхэмжлэлийг зөвхөн хүлээгдэж байгаа эсвэл төлөгдсөн төлөвтэй үед цуцална.");
  }

  await invoice.set({
    status: INVOICE_STATUS.CANCELED.code,
    statusDate: new Date(),
    cancelUser: cancelUser,
    cancelUserName: cancelUserName
  }).save();

  return invoice;
};
