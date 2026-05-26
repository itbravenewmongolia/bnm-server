import mongoose, { Document, Schema } from "mongoose";
import { ERRORS } from "../constant/ERRORS";
import { ValidationError } from "../utils/error-handlers";
import bcrypt from "bcryptjs";
import { SESSION_SCOPE } from "../constant/SESSION_SCOPE";
import { IRole } from "./Role";

export interface IAdmin extends Document {
  _id: Schema.Types.ObjectId;
  avatar: string | null;
  userName: string | null;
  lastName: string | null;
  firstName: string | null;
  password: string;
  role: IRole | string;
  sessionScope: string;
  email: string | null;
  phone: string | null;
  expiryHours: number;
  userSuspended: boolean;
  passwordNeedChange: boolean;
  userStatusDate: Date;
  userStatus: string;
  deviceImei: string;
  deviceToken: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
  validatePassword: (password: string) => Promise<boolean>;
  createPassword: (password: string) => Promise<string>;
}

const AdminSchema = new Schema<IAdmin>({
  password: {
    type: String,
    select: false,
  },
  avatar: String,
  userName: String,
  lastName: String,
  firstName: String,
  phone: String,
  email: String,
  role: {
    type: Schema.Types.ObjectId,
    ref: "Role"
  },
  expiryHours: {
    type: Number,
    default: 0,
  },
  userSuspended: {
    type: Boolean,
    default: false,
  },
  passwordNeedChange: {
    type: Boolean,
    default: false,
  },
  userStatusDate: {
    type: Date,
    default: Date.now,
  },
  userStatus: {
    type: String,
    default: "ACTIVE",
  },
  deviceImei: {
    type: String,
    default: "",
  },
  deviceToken: {
    type: String,
    default: "",
  },
  sessionScope: {
    type: String,
    default: SESSION_SCOPE.NONE,
  },
  deletedAt: {
    type: Date,
    default: null
  },
  deletedBy: {
    type: Schema.Types.ObjectId,
    ref: "Admin"
  },
}, {
  timestamps: true
});

AdminSchema.methods.createPassword = async function (password: string) {
  const SALT_ROUNDS = 10;
  const newPassword = await bcrypt.hash(password, SALT_ROUNDS);
  this.password = newPassword;
  return newPassword;
};

AdminSchema.methods.validatePassword = async function (password: string) {
  if (!this.password) {
    throw new ValidationError("Хүсэлт амжилтгүй");
  }
  try {
    const valid = await bcrypt.compare(password, this.password);
    return valid;
  } catch (error) {
    throw new ValidationError("Нууц үг шалгахад алдаа гарлаа");
  }
};
AdminSchema.index({ createdAt: 1 });
export const Admin = mongoose.model<IAdmin>("Admin", AdminSchema);