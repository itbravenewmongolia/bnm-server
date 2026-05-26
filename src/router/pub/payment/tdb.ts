import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { Payment } from "../../../model/Payment";
import { Invoice, IInvoice } from "../../../model/Invoice";
import { PAYMENT_STATUS } from "../../../constant/PAYMENT_STATUS";
import { INVOICE_STATUS } from "../../../constant/INVOICE_STATUS";
import { sendResendEmail } from "../../../utils/resend/mailer";
import { buildReceiptEmailHtml } from "../../../utils/invoices/receipt-email-template";

const PAID_STATUSES = ["FULLYPAID", "PARTPAID", "AUTHORIZED", "PAID"];
const FAILED_STATUSES = ["CANCELLED", "REJECTED", "REFUSED", "CLOSED", "VOIDED", "REFUNDED", "DECLINED", "EXPIRED"];

export const paymentTdbRouter = Router()
  .get("/tdb", async (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({ success: true });
  })
  .post("/tdb", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { payment: paymentId, status: tdbStatus } = req.body;

      if (!paymentId) {
        res.status(400).json({ success: false, error: "paymentId required" });
        return;
      }

      const payment = await Payment.findById(paymentId);
      if (!payment) {
        res.status(404).json({ success: false, error: "Payment not found" });
        return;
      }

      if (payment.status === PAYMENT_STATUS.PAID.code) {
        res.json({ success: true, status: payment.status });
        return;
      }

      const normalized = (tdbStatus ?? "").trim().toUpperCase();

      if (PAID_STATUSES.includes(normalized)) {
        await payment.set({
          status: PAYMENT_STATUS.PAID.code,
          statusDate: new Date(),
        }).save();

        if (payment.invoice) {
          const invoice = await Invoice.findById(payment.invoice);

          if (invoice && invoice.status !== INVOICE_STATUS.PAID.code) {
            await invoice.set({
              status: INVOICE_STATUS.PAID.code,
              statusDate: new Date(),
            }).save();

            if (invoice.email) {
              const html = buildReceiptEmailHtml({
                firstName: invoice.firstName ?? "",
                lastName: invoice.lastName ?? "",
                invoiceName: invoice.name,
                amount: invoice.amount,
                currency: invoice.currency,
                description: invoice.description ?? "",
                token: invoice.token,
                code: invoice.code || invoice.token.slice(0, 8).toUpperCase(),
              });

              await sendResendEmail({
                to: invoice.email,
                subject: `Payment confirmed — ${invoice.name}`,
                html,
              });
            }
          }
        }
      } else if (FAILED_STATUSES.includes(normalized)) {
        await payment.set({
          status: PAYMENT_STATUS.CANCELED.code,
          statusDate: new Date(),
        }).save();
      }

      res.json({ success: true, status: payment.status });
    } catch (error) {
      next(error);
    }
  });
