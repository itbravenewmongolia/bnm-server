import bcrypt from "bcryptjs";
import mongoose, { Document, Schema } from "mongoose";
import randomString from "randomstring";
import { IUser } from "./User";
import { ValidationError } from "../utils/error-handlers";
import { ERRORS } from "../constant";
import moment from "moment";

export interface IOtp extends Document {
  user: string | IUser;
  type: string;
  otpMethod: string;
  otpCharset: string;
  otpCode: string;
  otpMethodSent: Date;
  otpStatus: string;
  otpStatusDate: Date;
  phone?: string;
  email?: string;
  validateCode: (code: string) => Promise<boolean>;
  validateExpiryIn: () => Promise<boolean>;
  generateCode: () => Promise<string>;
}

const OtpSchema = new Schema<IOtp>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User"
    },
    type: String,
    phone: String,
    email: String,
    otpMethod: String,
    otpCharset: String,
    otpCode: String,
    otpMethodSent: Date,
    otpStatus: String,
    otpStatusDate: Date
  },
  {
    timestamps: true
  }
);

OtpSchema.methods.validateCode = async function (otpCode: string) {
  if (!(await bcrypt.compare(otpCode, this.otpCode))) return false;

  return true;
};

OtpSchema.methods.validateExpiryIn = async function () {
  const duration = moment.duration(moment(this.otpMethodSent).add(3, "minute").diff(moment(new Date())));
  if (duration.asSeconds() <= 0) return false;

  return true;
};

OtpSchema.methods.generateCode = async function () {
  const SALT_ROUNDS = 10;

  let rand;

  switch (this.otpCharset) {
    // case OTP_CHARSET.ALPHABETIC: {
    //   rand = randomString.generate({ length: 50, charset: "alphabetic" });
    //   break;
    // }
    case "NUMERIC": {
      rand = randomString.generate({
        length: 6,
        charset: "numeric"
      }); // Math.round(1000 + Math.random() * 899999);
      break;
    }
    default:
      throw new ValidationError(ERRORS.INVALID_ACTION);
  }

  const OTP_CODE = await bcrypt.hash(rand.toString(), SALT_ROUNDS);

  this.otpCode = OTP_CODE;

  return rand;
};

export const Otp = mongoose.model<IOtp>("Otp", OtpSchema);