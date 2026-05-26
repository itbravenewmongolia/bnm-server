import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IAdmin } from "./Admin";
import { IMerchant } from "./Merchant";

export interface ITransaction extends Document {
  hasCalculated: boolean,
  code: string,
  type: string,
  paymentMethod: string,
  objectType: string,
  object: string,
  user: IUser | string,
  merchant: IMerchant | string,
  amount: number,
  currency: string,
  description: string,
  creditAccountType: string,
  creditAccountName: string,
  creditAccountNumber: string,
  creditAccountCurrency: string,
  debitAccountType: string,
  debitAccountName: string,
  debitAccountNumber: string,
  debitAccountCurrency: string,
  debitBankCode: string,
  debitBankBranch: string,
  debitBankAccountName: string,
  debitBankAccountNumber: string,
  debitBankAccountCurrency: string,
  creditBankCode: string,
  creditBankBranch: string,
  creditBankAccountName: string,
  creditBankAccountNumber: string,
  creditBankAccountCurrency: string,
  transactionNo: string,
  transactionCode: string,
  transactionDate: Date,
  transactionNote: string,
  status: string,
  statusDate: Date,
  note: string,
  search: string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const TransactionSchema = new Schema<ITransaction>({
  hasCalculated: {
    type: Boolean,
    default: false
  },
  code: String,
  type: String,
  paymentMethod: String,
  objectType: String,
  object: String,
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  merchant: {
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  },
  amount: Number,
  currency: String,
  description: String,
  creditAccountType: String,
  creditAccountName: String,
  creditAccountNumber: String,
  creditAccountCurrency: String,
  debitAccountType: String,
  debitAccountName: String,
  debitAccountNumber: String,
  debitAccountCurrency: String,
  debitBankCode: String,
  debitBankBranch: String,
  debitBankAccountName: String,
  debitBankAccountNumber: String,
  debitBankAccountCurrency: String,
  creditBankCode: String,
  creditBankBranch: String,
  creditBankAccountName: String,
  creditBankAccountNumber: String,
  creditBankAccountCurrency: String,
  transactionNo: String,
  transactionCode: String,
  transactionDate: Date,
  transactionNote: String,
  status: String,
  statusDate: Date,
  note: String,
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

TransactionSchema.index({ search: "text" });

export const Transaction = mongoose.model<ITransaction>("Transaction", TransactionSchema);