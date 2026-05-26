import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IBooking } from "./Booking";
import { IAdmin } from "./Admin";

export interface IInvoice extends Document {
  code: string;
  name: string;
  user: IUser | string;
  firstName: string;
  lastName: string;
  senderName: string;
  receiverName: string;
  templateCode: string;
  objectType: string;
  object: string;
  hasBeneficiaryAccount: boolean;
  beneficiaryBankCode: string;
  beneficiaryBankBranch: string;
  beneficiaryAccountName: string;
  beneficiaryAccountNumber: string;
  beneficiaryAccountCurrency: string;
  amount: number;
  currency: string;
  description: string;
  status: string;
  statusDate: Date;
  confirmUser: IUser | string;
  confirmUserName: string;
  cancelUser: IUser | string;
  cancelUserName: string;
  booking: IBooking | string;
  bookings: (IBooking | string)[];
  email: string;
  token: string;
  tdbPayment: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const InvoiceSchema = new Schema<IInvoice>({
  code: String,
  name: String,
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  firstName: String,
  lastName: String,
  senderName: String,
  receiverName: String,
  templateCode: String,
  objectType: String,
  object: String,
  hasBeneficiaryAccount: {
    type: Boolean,
    default: false
  },
  beneficiaryBankCode: String,
  beneficiaryBankBranch: String,
  beneficiaryAccountName: String,
  beneficiaryAccountNumber: String,
  beneficiaryAccountCurrency: String,
  amount: Number,
  currency: String,
  description: String,
  status: String,
  statusDate: Date,
  confirmUser: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  confirmUserName: String,
  cancelUser: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  cancelUserName: String,
  booking: {
    type: Schema.Types.ObjectId,
    ref: "Booking"
  },
  bookings: [{
    type: Schema.Types.ObjectId,
    ref: "Booking"
  }],
  email: String,
  token: { type: String, index: true, sparse: true },
  tdbPayment: String,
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

export const Invoice = mongoose.model<IInvoice>("Invoice", InvoiceSchema);
