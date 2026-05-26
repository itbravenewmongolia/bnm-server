import { NextFunction, Router } from "express";
import Joi from "joi";
import crypto from "crypto";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { Invoice } from "../../../model/Invoice";
import { sendResendEmail } from "../../../utils/resend/mailer";
import { buildInvoiceEmailHtml } from "../../../utils/invoices/email-template";
import INVOICE_TEMPLATES from "../../../constant/INVOICE_TEMPLATES";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  email: Joi.string().email().required(),
  name: Joi.string().required(),
  amount: Joi.number().positive().required(),
  currency: Joi.string().valid("USD", "EUR", "MNT").required(),
  description: Joi.string().optional().allow(""),
  templateCode: Joi.string().valid("BOOKING", "REFUND").default("BOOKING"),
});

type IBody = {
  firstName: string;
  lastName: string;
  email: string;
  name: string;
  amount: number;
  currency: string;
  description?: string;
  templateCode: "BOOKING" | "REFUND";
};

export const invoiceSendRouter = Router().post(
  "/send",
  auth,
  validate(schema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, name, amount, currency, description, templateCode, firstName, lastName }: IBody = req.body;

      const template = INVOICE_TEMPLATES[templateCode];
      const token = crypto.randomBytes(32).toString("hex");

      const invoice = new Invoice({
        name,
        firstName,
        lastName,
        email,
        amount,
        currency,
        description,
        templateCode,
        senderName: template.senderName,
        hasBeneficiaryAccount: true,
        beneficiaryBankCode: template.beneficiaryBankCode,
        beneficiaryBankBranch: template.beneficiaryBankBranch,
        beneficiaryAccountName: template.beneficiaryAccountName,
        beneficiaryAccountNumber: template.beneficiaryAccountNumber,
        beneficiaryAccountCurrency: template.beneficiaryAccountCurrency,
        token,
        status: "PENDING",
        statusDate: new Date(),
      });

      await invoice.save();

      const html = buildInvoiceEmailHtml({
        firstName,
        lastName,
        invoiceName: name,
        amount,
        currency,
        description: description ?? "",
        token,
        beneficiaryAccountName: template.beneficiaryAccountName,
        beneficiaryAccountNumber: template.beneficiaryAccountNumber,
        beneficiaryBankCode: template.beneficiaryBankCode,
      });

      const emailResult = await sendResendEmail({
        to: email,
        subject: `Invoice: ${name}`,
        html,
      });

      if (!emailResult.ok) {
        console.error("Invoice email send failed:", emailResult.error);
      }

      res.status(201).json({
        success: true,
        invoiceId: (invoice._id as any).toString(),
        emailSent: emailResult.ok,
      });
    } catch (err) {
      next(err);
    }
  }
);

export const apiInvoiceSend: IApi = {
  uri: "/api/invoices/send",
  method: "POST",
  response: { success: "boolean", invoiceId: "string", emailSent: "boolean" },
  description: "Admin: create invoice and send email to customer",
  validations: ["Check admin"],
};
