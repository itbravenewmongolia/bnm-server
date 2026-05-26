import { NextFunction, Router } from "express";
import { Request, Response, createExpireIn, signIn } from "../../../middlewares/user-sign";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { Otp } from "../../../model/Otp";
import Joi from "joi";
import { appAuth } from "../../../middlewares/user-auth";
import { SESSION_SCOPE } from "../../../constant";

const schema = Joi.object({
  otpCode: Joi.string().max(6).required(),
  otpMethod: Joi.string().valid("EMAIL").required()
});

export const otpVerifyRouter = Router().post("/verify", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { otpCode, otpMethod } = req.body;
  const otp = await Otp.findOne({ otpMethod, user: req.user, otpStatus: "NEW" }).sort({ _id: -1 });

  if (!otp) return next(new ValidationError("Баталгаажуулах код буруу байна!"));
  if (!(await otp.validateCode(otpCode))) return next(new ValidationError("Баталгаажуулах код буруу байна!"));
  if (!(await otp.validateExpiryIn())) return next(new ValidationError("Баталгаажуулах кодны идэвхтэй хугацаа дууссан байна!"));

  otp.set({
    otpStatus: "SUCCESS",
    otpStatusDate: new Date()
  });

  await otp.save();

  await Otp.updateMany(
    {
      user: req.user,
      otpStatus: "NEW"
    },
    {
      otpStatus: "EXPIRED",
      otpStatusDate: new Date()
    }
  );

  switch (otp.type) {
    case "REGISTER": {
      await req.user
        ?.set({
          userStatus: "VERIFIED",
          userStatusDate: new Date()
        })
        .save();

      signIn(
        res,
        {
          user: req.user!,
          expiresIn: createExpireIn(24 * 30, "hours"),
        },
        SESSION_SCOPE.AUTHORIZED
      );

      break;
    }
    case "FORGOT": {
      signIn(
        res,
        {
          user: req.user!,
          expiresIn: createExpireIn(24 * 30, "hours"),
        },
        SESSION_SCOPE.CHANGE_PASSWORD
      );
      break;
    }
    default:
      return next(new ValidationError("INVALID_OTP_METHOD"));
  }
});