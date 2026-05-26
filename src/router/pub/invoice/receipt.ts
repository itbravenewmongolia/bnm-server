import { NextFunction, Request, Response, Router } from "express";
import { Invoice } from "../../../model/Invoice";
import { buildReceiptPdf } from "../../../utils/invoices/pdf-receipt";

export const pubInvoiceReceiptRouter = Router().get(
  "/:token/receipt",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.params;

      const invoice = await Invoice.findOne({ token, deletedAt: null });

      if (!invoice) {
        res.status(404).json({ success: false, error: "Invoice not found" });
        return;
      }

      if (invoice.status !== "PAID") {
        res.status(400).json({ success: false, error: "Invoice is not paid yet" });
        return;
      }

      const filename = `receipt-${invoice.code || token.slice(0, 8)}.pdf`;
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

      const stream = buildReceiptPdf({
        invoiceName: invoice.name,
        firstName: invoice.firstName,
        lastName: invoice.lastName,
        amount: invoice.amount,
        currency: invoice.currency,
        description: invoice.description,
        status: invoice.status,
        statusDate: invoice.statusDate,
        createdAt: invoice.createdAt,
        code: invoice.code || token.slice(0, 8).toUpperCase(),
      });

      stream.pipe(res);
    } catch (err) {
      next(err);
    }
  }
);
