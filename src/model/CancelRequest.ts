import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IBooking } from "./Booking";
import { IAdmin } from "./Admin";

export interface ICancelRequest extends Document {
  user: IUser | string;
  booking: IBooking | string;
  status: string;
  statusDate: string;
  note: string;
  adminNote: string;
  admin: IUser | string;
  refundAmount: number;
  requestedBy: string;
  bankCode: string | null;
  iban: string | null;
  bankAccountNumber: string | null;
  bankAccountName: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

export const CancelRequestSchema = new Schema<ICancelRequest>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  booking: {
    type: Schema.Types.ObjectId,
    ref: "Booking"
  },
  status: String,
  statusDate: Date,
  note: String,
  adminNote: String,
  admin: {
    type: Schema.Types.ObjectId,
    ref: "Admin"
  },
  refundAmount: Number,
  requestedBy: String,
  bankCode: { type: String, default: null },
  iban: { type: String, default: null },
  bankAccountNumber: { type: String, default: null },
  bankAccountName: { type: String, default: null },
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

CancelRequestSchema.index({ createdAt: 1 });
export const CancelRequest = mongoose.model<ICancelRequest>("CancelRequest", CancelRequestSchema);