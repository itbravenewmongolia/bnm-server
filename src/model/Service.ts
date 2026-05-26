import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { IImage } from "./Image";
import { IMerchant } from "./Merchant";

export interface IService extends Document {
  merchant: IMerchant | string;
  name: string;
  description: string;
  price: number;
  images: (IImage | string)[];
  mainImage: IImage | string;
  createdType: string;
  createdBy: IAdmin | string;
  updatedBy: IAdmin | string;
  deletedBy: IAdmin | string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const ServiceSchema = new Schema<IService>({
  merchant: { type: Schema.Types.ObjectId, ref: "Merchant" },
  name: String,
  description: String,
  price: Number,
  images: [{ type: Schema.Types.ObjectId, ref: "Image" }],
  mainImage: { type: Schema.Types.ObjectId, ref: "Image" },
  status: String,
  createdType: String,
  createdBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  updatedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  deletedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  deletedAt: { type: Date, default: null },
}, { timestamps: true });

ServiceSchema.index({ createdAt: 1 });

export const Service = mongoose.model<IService>("Service", ServiceSchema);
