import { NextFunction, Router } from "express";
import { Request, Response, createExpireIn } from "../../../middlewares/user-sign";
import { validate } from "../../../middlewares/validate.middleware";
import { IOtp, Otp } from "../../../model/Otp";
import Joi from "joi";
import { User } from "../../../model/User";
import { ValidationError } from "../../../utils/error-handlers";
import { Resend } from 'resend';
import { appAuth } from "../../../middlewares/user-auth";

const maskEmail = (email: string) => {
  const [name, domain] = email.split("@");
  if (!name || !domain) return email;

  const visible = name.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(name.length - visible.length, 0))}@${domain}`;
};

const schema = Joi.object({
  type: Joi.string().valid("FORGOT", "REGISTER", "DEACTIVE").required(),
  // email: Joi.string().email().when("type", { is: "REGISTER", then: Joi.required() }),
});

export const otpGetRouter = Router().get("/get", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  // const { type, email } = req.query as { type: string; email: string };
  const { type } = req.query as { type: string };

  try {
    let otp: IOtp | null = null;
    let userEmail: string | null = null;

    if (!req.user) return next(new ValidationError("Хэрэглэгч олдсонгүй!"));

    userEmail = req.user.email;

    otp = new Otp({
      type,
      user: req.user,
      otpCharset: "NUMERIC",
      otpMethod: "EMAIL",
      otpMethodSent: new Date(),
      otpStatus: "NEW",
      otpStatusDate: new Date()
    });

    if (!userEmail) return next(new ValidationError("Имэйл олдсонгүй!"));

    const code = await otp.generateCode();
    await otp.save();

    // await sendEmail({
    //   data: otp,
    //   subject: `OTP Code for ${type}`,
    //   to: [userEmail],
    //   text: `Your OTP code is ${code}. This code will expire in 3 minutes.`
    // });

    const resend = new Resend('re_aP8zAcyT_2wD19SGVUTNLVjckb72JbpVp');

    resend.emails.send({
      from: 'noreply@bravenewmongoliatours.com',
      to: userEmail,
      subject: 'Your OTP Code',
      html: '<p>`Таны OTP код: || Your OTP Code:` <strong>' + code + '</strong></p>'
    });

    const expireAt = createExpireIn(3, "minutes");

    res.json({
      otpMethod: otp.otpMethod,
      otpCharset: otp.otpCharset,
      expiryIn: new Date(expireAt * 1000),
      message: `OTP код ${maskEmail(userEmail)} хаяг руу илгээгдлээ.`
    });

  } catch (error) {
    console.log("error", error);
    return next(error);
  }
});
