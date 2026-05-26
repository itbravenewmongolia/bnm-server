import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IBooking } from "./Booking";
import { IProperty } from "./Property";
import { IPropertyVersion } from "./PropertyVersion";
import { IInvoice } from "./Invoice";
import { IAdmin } from "./Admin";
import { IMerchant } from "./Merchant";

export interface IPayment extends Document {
  user: IUser | string;
  invoice: IInvoice | string;
  method: string;
  amount: number;
  currency: string;
  description: string;
  status: string,
  statusDate: Date,
  note: string,
  booking: IBooking | string;
  bookings: (IBooking | string)[];
  qpay: any,
  tdb: any,
  qpayInvoiceId: string;
  property: IProperty | string;
  propertyVersion: IPropertyVersion | string;
  merchant: IMerchant | string;
  search: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const PaymentSchema = new Schema<IPayment>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  invoice: {
    type: Schema.Types.ObjectId,
    ref: "Invoice"
  },
  method: String,
  amount: Number,
  currency: String,
  description: String,
  status: String,
  statusDate: Date,
  note: String,
  booking: {
    type: Schema.Types.ObjectId,
    ref: "Booking"
  },
  bookings: [{
    type: Schema.Types.ObjectId,
    ref: "Booking"
  }],
  qpay: Schema.Types.Mixed,
  tdb: Schema.Types.Mixed,
  qpayInvoiceId: String,
  merchant: {
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  },
  property: {
    type: Schema.Types.ObjectId,
    ref: "Property"
  },
  propertyVersion: {
    type: Schema.Types.ObjectId,
    ref: "PropertyVersion"
  },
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

PaymentSchema.index({ search: "text" });

export const Payment = mongoose.model<IPayment>("Payment", PaymentSchema);
