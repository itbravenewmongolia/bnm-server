import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { IImage } from "./Image";

export interface IPaymentMethod extends Document {
  name: string,
  code: string,
  isActive: boolean,
  image: IImage | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const PaymentMethodSchema = new Schema<IPaymentMethod>({
  name: String,
  code: String,
  isActive: {
    type: Boolean,
    default: true
  },
  image: {
    type: Schema.Types.ObjectId,
    ref: "Image"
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

export const PaymentMethod = mongoose.model<IPaymentMethod>("PaymentMethod", PaymentMethodSchema);