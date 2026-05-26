import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { IImage } from "./Image";
import { IMerchant } from "./Merchant";
import { IVideo } from "./Video";

export interface IProduct extends Document {
  merchant: IMerchant | string;
  title: string;
  description: string;
  sort: number;
  price: number;
  isCompromise: boolean;
  images: (IImage | string)[];
  mainImage: IImage | string;
  mainVideo: IVideo | string;
  url: string;
  videos: (IVideo | string)[];
  status: string;
  createdType: string;
  createdBy: IAdmin | string;
  updatedBy: IAdmin | string;
  deletedBy: IAdmin | string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  merchant: { type: Schema.Types.ObjectId, ref: "Merchant" },
  url: String,
  title: String,
  description: String,
  sort: Number,
  price: Number,
  isCompromise: Boolean,
  images: [{ type: Schema.Types.ObjectId, ref: "Image" }],
  mainImage: { type: Schema.Types.ObjectId, ref: "Image" },
  mainVideo: { type: Schema.Types.ObjectId, ref: "Video" },
  videos: [{ type: Schema.Types.ObjectId, ref: "Video" }],
  status: String,
  createdType: String,
  createdBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  updatedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  deletedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  deletedAt: { type: Date, default: null },
}, { timestamps: true });

ProductSchema.index({ createdAt: 1 });

export const Product = mongoose.model<IProduct>("Product", ProductSchema);
