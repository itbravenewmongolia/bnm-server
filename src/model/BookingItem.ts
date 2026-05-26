import mongoose, { Document, Schema } from "mongoose";
import { IProperty } from "./Property";
import { IUser } from "./User";
import { IPropertyVersion } from "./PropertyVersion";
import { IPayment } from "./Payment";
import { IAdmin } from "./Admin";
import { IMerchant } from "./Merchant";
import { IBooking } from "./Booking";

export interface IBookingItem extends Document {
  booking: IBooking | string;
  property: IProperty | string;
  propertyVersion: IPropertyVersion | string;
  merchant: IMerchant | string;
  startDate: Date;
  endDate: Date;
  user: IUser | string;
  days: number;
  code: string;
  amount: number;
  totalAmount: number;
  discount: number;
  currency: string;
  status: string;
  statusDate: Date;
  payment: IPayment | string;
  paymentStatus: string;
  deadline: Date;
  search: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const BookingItemSchema = new Schema<IBookingItem>({
  booking: {
    type: Schema.Types.ObjectId,
    ref: "Booking"
  },
  property: {
    type: Schema.Types.ObjectId,
    ref: "Property"
  },
  propertyVersion: {
    type: Schema.Types.ObjectId,
    ref: "PropertyVersion"
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  code: String,
  days: Number,
  amount: Number,
  totalAmount: Number,
  discount: Number,
  currency: String,
  status: String,
  statusDate: Date,
  startDate: Date,
  endDate: Date,
  paymentStatus: String,
  payment: {
    type: Schema.Types.ObjectId,
    ref: "Payment"
  },
  merchant: {
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  },
  deadline: Date,
  search: String,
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

BookingItemSchema.index({ createdAt: 1 });
export const BookingItem = mongoose.model<IBookingItem>("BookingItem", BookingItemSchema);
