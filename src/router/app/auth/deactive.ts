import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { BOOKING_STATUS } from "../../../constant/BOOKING_STATUS";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Booking } from "../../../model/Booking";
import { Otp } from "../../../model/Otp";
import Joi from "joi";

const schema = Joi.object({
  otpCode: Joi.string().max(6).required(),
  otpMethod: Joi.string().valid("EMAIL").required()
});

type IBody = {
  otpCode: string;
  otpMethod: string;
}
export const authDeactiveRouter = Router().post("/deactive", appAuth(true), validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { otpCode, otpMethod } = req.body as IBody;
  try {
    const otp = await Otp.findOne({ otpMethod, user: req.user, otpStatus: "NEW", type: "DEACTIVE" }).sort({ _id: -1 });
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

    const bookings = await Booking.findOne({
      user: req.user,
      status: BOOKING_STATUS.PAID.code
    });

    if (bookings) {
      return next(new ValidationError("Захиалга бүрэн дуусаагүй байна."))
    }

    await req.user?.deleteOne();
    res.json({
      success: true
    });
  } catch (error: any) {
    console.error("Image upload failed:", error?.message || error);
    return next(new ValidationError("Image upload failed"));
  }
});

export const appUserDelete: IApi = {
  uri: "/app/users/:id",
  method: "DELETE",
  response: "IUser",
  description: "Admin user delete api",
  validations: ["Check admin"]
}
