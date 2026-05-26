import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IAdmin } from "./Admin";

export interface IAttempt extends Document {
  user: string | IUser;
  admin: string | IAdmin;
  ipAddress: string;
  attemptStatus: string;
  attemptStatusDate: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const AttemptSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  admin: {
    type: Schema.Types.ObjectId,
    ref: "Admin"
  },
  ipAddress: String,
  attemptStatus: String,
  attemptStatusDate: Date,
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

export const Attempt = mongoose.model<IAttempt>("Attempt", AttemptSchema);