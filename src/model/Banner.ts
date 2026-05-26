import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";

export interface IBanner extends Document {
  name: string;
  description: string;
  sort: number;
  mainImage: (IImage | string);
  images: (IImage | string)[];
  imagePosition: string;
  type: string;
  url: string;
  status: string;
  isActive: boolean;
  isHomeScreen: boolean;
  isAppScreen: boolean;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const BannerSchema = new Schema<IBanner>({
  name: String,
  description: String,
  sort: Number,
  type: String,
  mainImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  url: String,
  images: [{
    type: Schema.Types.ObjectId,
    ref: "Image"
  }],
  imagePosition: String,
  status: String,
  isActive: {
    type: Boolean,
    default: true
  },
  isHomeScreen: {
    type: Boolean,
    default: false
  },
  isAppScreen: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "Admin"
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref: "Admin"
  },
  deletedBy: {
    type: Schema.Types.ObjectId,
    ref: "Admin"
  },
  deletedAt: {
    type: Date,
    default: null
  },
}, {
  timestamps: true
});

BannerSchema.index({ createdAt: 1 });
export const Banner = mongoose.model<IBanner>("Banner", BannerSchema);