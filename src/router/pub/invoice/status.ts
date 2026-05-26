import { NextFunction, Request, Response, Router } from "express";
import { Invoice } from "../../../model/Invoice";
import { Payment } from "../../../model/Payment";
import { PAYMENT_STATUS } from "../../../constant/PAYMENT_STATUS";
import { INVOICE_STATUS } from "../../../constant/INVOICE_STATUS";
import { sendResendEmail } from "../../../utils/resend/mailer";
import { buildReceiptEmailHtml } from "../../../utils/invoices/receipt-email-template";

export const pubInvoiceStatusRouter = Router().get(
  "/:token/status",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.params;
      const { paymentId } = req.query;

      const invoice = await Invoice.findOne({ token, deletedAt: null });

      if (!invoice) {
        res.status(404).json({ success: false, error: "Invoice not found" });
        return;
      }

      // Invoice аль хэдийн PAID бол шууд буцаана
      if (invoice.status === INVOICE_STATUS.PAID.code) {
        res.json({
          success: true,
          status: invoice.status,
          receiptReady: true,
        });
        return;
      }

      // paymentId ирсэн бол тухайн payment-г шалгаж invoice confirm хийнэ
      if (paymentId && typeof paymentId === "string") {
        const payment = await Payment.findById(paymentId);

        if (payment && payment.status === PAYMENT_STATUS.PAID.code) {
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

            sendResendEmail({
              to: invoice.email,
              subject: `Payment confirmed — ${invoice.name}`,
              html,
            }).catch((err) => console.error("Receipt email failed:", err));
          }

          res.json({
            success: true,
            status: INVOICE_STATUS.PAID.code,
            receiptReady: true,
          });
          return;
        }
      }

      res.json({
        success: true,
        status: invoice.status,
        receiptReady: false,
      });
    } catch (err) {
      next(err);
    }
  }
);
