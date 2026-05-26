import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";
import { IReference } from "./Reference";
import { IMerchant } from "./Merchant";
import { ITour } from "./Tour";
export interface IBeautifulPlace extends Document {
  _id: Schema.Types.ObjectId,
  name: string;
  description: string;
  sort: number;
  mainImage: (IImage | string);
  images: (IImage | string)[];
  imagePosition: string;
  status: string;
  type: string;
  reference: IReference | string;
  isHomeScreen: boolean;
  isAppScreen: boolean;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  nearbyBeautifulPlaces: (IBeautifulPlace | string)[];
  nearByMerchants: (IMerchant | string)[];
  savesCount: number;
  tours: {
    tour: (ITour | string),
    sort: number
  }[];
  oneDayTours: (ITour | string)[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const BeautifulPlaceSchema = new Schema<IBeautifulPlace>({
  name: String,
  description: String,
  sort: Number,
  mainImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  images: [{
    type: Schema.Types.ObjectId,
    ref: "Image"
  }],
  nearbyBeautifulPlaces: [{
    type: Schema.Types.ObjectId,
    ref: "BeautifulPlace"
  }],
  nearByMerchants: [{
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  }],
  tours: [{
    tour: {
      type: Schema.Types.ObjectId,
      ref: "Tour"
    },
    sort: Number
  }],
  oneDayTours: [{
    type: Schema.Types.ObjectId,
    ref: "Tour"
  }],
  imagePosition: String,
  status: String,
  type: String,
  reference: {
    type: Schema.Types.ObjectId,
    ref: "Reference"
  },
  savesCount: Number,
  isHomeScreen: {
    type: Boolean,
    default: false
  },
  isAppScreen: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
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
}, {
  timestamps: true
});

BeautifulPlaceSchema.index({ createdAt: 1, type: 1 });
export const BeautifulPlace = mongoose.model<IBeautifulPlace>("BeautifulPlace", BeautifulPlaceSchema);