import { NextFunction, Router } from "express";
import Joi from "joi";
import { Resend } from "resend";
import { config } from "../../../config";
import { erp, Request, Response } from "../../../middlewares/erp";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { Contact } from "../../../model/Contact";

const schema = Joi.object({
  to: Joi.string().valid("NOMADIC").required(),
  firstName: Joi.string().max(100).optional().allow(null, ""),
  lastName: Joi.string().max(100).optional().allow(null, ""),
  phone: Joi.string().max(50).optional().allow(null, ""),
  email: Joi.string().email().optional().allow(null, ""),
  region: Joi.string().max(200).optional().allow(null, ""),
  message: Joi.string().max(500).optional().allow(null, ""),
}).custom((value, helpers) => {
  if (!value.email && !value.phone) {
    return helpers.error("any.custom");
  }
  return value;
}, "email or phone required");

const escapeHtml = (value?: string | null) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const erpMailerRouter = Router().post(
  "/send",
  erp,
  validate(schema),
  async (req: Request, res: Response, next: NextFunction) => {
    const {
      to,
      firstName,
      lastName,
      phone,
      email,
      region,
      message,
    } = req.body as {
      to: string;
      firstName?: string | null;
      lastName?: string | null;
      phone?: string | null;
      email?: string | null;
      region?: string | null;
      message?: string | null;
    };

    try {
      let userEmail: string | undefined;

      if (to === "NOMADIC") {
        userEmail = config.EMAIL_NOMADIC;
      }

      if (!userEmail) {
        return next(new ValidationError("Хүлээн авагч олдсонгүй."));
      }

      const name = [firstName, lastName].filter(Boolean).join(" ").trim();

      const resend = new Resend(config.RESEND_API_KEY);

      await Contact.create({
        to,
        firstName,
        lastName,
        name,
        phone,
        email,
        region,
        message,
      });

      await resend.emails.send({
        from: "noreply@bravenewmongoliatours.com",
        to: userEmail,
        subject: "New Nomadic inquiry",
        html: `
          <p><strong>Нэр:</strong> ${escapeHtml(name)}</p>
          <p><strong>И-мэйл:</strong> ${escapeHtml(email)}</p>
          <p><strong>Утас:</strong> ${escapeHtml(phone)}</p>
          <p><strong>Бүс / Улс:</strong> ${escapeHtml(region)}</p>
          <p><strong>Мессеж:</strong><br/>${escapeHtml(message)}</p>
        `,
      });

      return res.json({
        success: true,
      });
    } catch (error) {
      console.log("error", error);
      return next(error);
    }
  }
);