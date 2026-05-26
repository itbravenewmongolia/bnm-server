import bcrypt from "bcryptjs";
import mongoose, { Document, Schema } from "mongoose";
import { ERRORS, SESSION_SCOPE } from "../constant";
import { ValidationError } from "../utils/error-handlers";
import { IAdmin } from "./Admin";

export interface IUser extends Document {
  _id: Schema.Types.ObjectId;
  avatar: string | null;
  userName: string | null;
  lastName: string | null;
  firstName: string | null;
  password: string;
  sessionScope: string;
  notificationCount: number;
  userStatus?: string;
  userStatusDate: Date;
  email: string | null;
  phone: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
  validatePassword: (password: string) => Promise<boolean>;
  createPassword: (password: string) => Promise<string>;
}

const UserSchema = new Schema<IUser>({
  password: {
    type: String,
    required: true,
    select: false,
  },
  avatar: String,
  userName: String,
  lastName: String,
  firstName: String,
  phone: String,
  email: String,
  userStatus: {
    type: String,
    enum: ["NEW", "VERIFIED", "BLOCKED"],
    default: "NEW"
  },
  userStatusDate: {
    type: Date,
    default: Date.now
  },
  sessionScope: {
    type: String,
    default: SESSION_SCOPE.NONE,
  },
  notificationCount: {
    type: Number,
    default: 0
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

UserSchema.methods.createPassword = async function (password: string) {
  const SALT_ROUNDS = 10;
  const newPassword = await bcrypt.hash(password, SALT_ROUNDS);
  this.password = newPassword;
  return newPassword;
};

UserSchema.methods.validatePassword = async function (password: string) {
  if (!this.password) {
    throw new ValidationError("Хүсэлт амжилтгүй");
  }
  try {
    return await bcrypt.compare(password, this.password);
  } catch (error) {
    throw new ValidationError("Нууц үг шалгахад алдаа гарлаа");
  }
};

export const User = mongoose.model<IUser>("User", UserSchema);
