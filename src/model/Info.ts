import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";
import { IVideo } from "./Video";
import { IProperty } from "./Property";
import { IMerchant } from "./Merchant";
import { IInfoCategory } from "./InfoCategory";
import { IBanner } from "./Banner";
export interface IInfo extends Document {
  infoCategory: IInfoCategory | string;
  property: IProperty | string;
  merchant: IMerchant | string;
  title: string;
  description: string;
  sort: number;
  images: (IImage | string)[];
  mainImage: (IImage | string);
  mainVideo: (IVideo | string);
  url: string;
  banners: (IBanner | string)[];
  videos: (IVideo | string)[];
  status: string;
  nearByCommercial: (IMerchant | string)[];
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const InfoSchema = new Schema<IInfo>({
  infoCategory: {
    type: Schema.Types.ObjectId,
    ref: "InfoCategory"
  },
  property: {
    type: Schema.Types.ObjectId,
    ref: "Property"
  },
  merchant: {
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  },
  nearByCommercial: [{
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  }],
  banners: [{
    type: Schema.Types.ObjectId,
    ref: "Banner"
  }],
  url: String,
  title: String,
  description: String,
  sort: Number,
  images: [{
    type: Schema.Types.ObjectId,
    ref: "Image"
  }],
  mainImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  mainVideo: {
    type: Schema.Types.ObjectId,
    ref: "Video"
  },
  videos: [{
    type: Schema.Types.ObjectId,
    ref: "Video"
  }],
  status: String,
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

InfoSchema.index({ createdAt: 1 });

export const Info = mongoose.model<IInfo>("Info", InfoSchema);