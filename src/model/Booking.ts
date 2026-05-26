import mongoose, { Document, Schema } from "mongoose";
import { IProperty } from "./Property";
import { IUser } from "./User";
import { IPropertyVersion } from "./PropertyVersion";
import { IPayment } from "./Payment";
import { IAdmin } from "./Admin";
import { IMerchant } from "./Merchant";

export interface IBooking extends Document {
  user: IUser | string;
  code: string;
  itemCount: number;
  property?: IProperty | string;
  propertyVersion?: IPropertyVersion | string;
  startDate: Date;
  endDate: Date;
  amount: number;
  discount: number;
  totalAmount: number;
  currency: string;
  status: string;
  payment: IPayment | string;
  paymentStatus: string;
  days: number;
  statusDate: Date;
  deadline: Date;
  merchant: IMerchant | string;
  search: string;
  guestPhone: string | null;
  cancellationPolicy: { rules: { days: number; percent: number }[] } | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const BookingSchema = new Schema<IBooking>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  code: String,
  itemCount: {
    type: Number,
    default: 1
  },
  property: {
    type: Schema.Types.ObjectId,
    ref: "Property"
  },
  propertyVersion: {
    type: Schema.Types.ObjectId,
    ref: "PropertyVersion"
  },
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
  guestPhone: {
    type: String,
    default: null
  },
  cancellationPolicy: {
    type: new Schema({
      rules: [{
        _id: false,
        days: { type: Number, required: true },
        percent: { type: Number, required: true },
      }],
    }, { _id: false }),
    default: null,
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
  timestamps: true,
  toJSON: {
    virtuals: true
  },
  toObject: {
    virtuals: true
  }
});

BookingSchema.index({ createdAt: 1 });
BookingSchema.virtual("items", {
  ref: "BookingItem",
  localField: "_id",
  foreignField: "booking"
});
export const Booking = mongoose.model<IBooking>("Booking", BookingSchema);
