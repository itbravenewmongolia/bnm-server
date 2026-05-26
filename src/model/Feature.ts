import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";
import { IVideo } from "./Video";
import { IBanner } from "./Banner";
import { IProperty } from "./Property";
import { IBeautifulPlace } from "./BeautifulPlace";
import { IMerchant } from "./Merchant";

export interface IFeature extends Document {
  banner: IBanner | string;
  beautifulPlace: IBeautifulPlace | string;
  property: IProperty | string;
  merchant: IMerchant | string;
  title: string;
  description: string;
  sort: number;
  type: string;
  images: (IImage | string)[];
  mainImage: (IImage | string);
  mainVideo: (IVideo | string);
  url: string;
  videos: (IVideo | string)[];
  status: string;
  isTrainingHall: boolean;
  location: {
    type: "Point",
    coordinates: [number, number]
  },
  latitude: number;
  longitude: number;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const FeatureSchema = new Schema<IFeature>({
  banner: {
    type: Schema.Types.ObjectId,
    ref: "Banner"
  },
  beautifulPlace: {
    type: Schema.Types.ObjectId,
    ref: "BeautifulPlace"
  },
  type: String,
  property: {
    type: Schema.Types.ObjectId,
    ref: "Property"
  },
  merchant: {
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  },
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
  isTrainingHall: Boolean,
  location: {
    type: {
      type: String,
      default: "Point"
    },
    coordinates: [Number, Number]
  },
  latitude: Number,
  longitude: Number,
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

FeatureSchema.index({ createdAt: 1 });
export const Feature = mongoose.model<IFeature>("Feature", FeatureSchema);