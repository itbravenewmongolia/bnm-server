import { NextFunction, Request, Response, Router } from "express";
import { Invoice } from "../../../model/Invoice";

export const pubInvoiceGetRouter = Router().get(
  "/:token",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.params;

      const invoice = await Invoice.findOne({ token, deletedAt: null });

      if (!invoice) {
        res.status(404).json({ success: false, error: "Invoice not found" });
        return;
      }

      res.json({
        success: true,
        invoice: {
          _id: invoice._id,
          name: invoice.name,
          amount: invoice.amount,
          currency: invoice.currency,
          description: invoice.description,
          firstName: invoice.firstName,
          lastName: invoice.lastName,
          status: invoice.status,
          beneficiaryAccountName: invoice.beneficiaryAccountName,
          beneficiaryAccountNumber: invoice.beneficiaryAccountNumber,
          beneficiaryBankCode: invoice.beneficiaryBankCode,
          beneficiaryAccountCurrency: invoice.beneficiaryAccountCurrency,
          createdAt: invoice.createdAt,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);
