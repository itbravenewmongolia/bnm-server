import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { IVideo } from "./Video";
import { IImage } from "./Image";
import { IBeautifulPlace } from "./BeautifulPlace";
import { IReference } from "./Reference";
import { ICommercial } from "./Commercial";

export interface IMerchant extends Document {
  _id: Schema.Types.ObjectId,
  name: string;
  description: string;
  code: string; // ?erp
  ttd: string; // ?erp
  startDate: Date; // ?erp
  endDate: Date; // ?erp
  address: string;
  phone: string;
  email: string;
  phoneSecond: string;
  profile: string | IImage;
  profileType: string;
  beautifulPlace: IBeautifulPlace | string;
  longitude: number,
  latitude: number,
  facebookLink: string,
  socialLink: string,
  location: {
    type: "Point",
    coordinates: [number, number]
  },
  createdType: string,
  image3d: IImage;
  commercial: ICommercial | string;
  isCommercial: boolean;
  commercialType: IReference | string;
  commercialSubType: IReference | string;
  sort: number;
  nearbyBeautifulPlaces: (IBeautifulPlace | string)[];
  nearByMerchants: (IMerchant | string)[];
  relatedMerchants: (IMerchant | string)[];
  videos: (IVideo | string)[];
  images: (IImage | string)[];
  mainImage: (IImage | string);
  coverImage: (IImage | string);
  promotionalVideoUrl: string;
  reviewReelUrl: string;
  savesCount: number;
  status: string;
  avgRate: number;
  totalRates: number;
  isAdminActive: boolean;
  isActive: boolean;
  merchantType: string;
  paymentEnabled: boolean;
  paymentExpiryDate: Date | null;
  paymentPlan: string;
  cancellationPolicy: { rules: { days: number; percent: number }[] } | null;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const MerchantSchema = new Schema<IMerchant>({
  _id: {
    type: Schema.Types.ObjectId,
    default: () => new mongoose.Types.ObjectId()
  },
  name: String,
  description: String,
  code: String, // erp
  ttd: String, // erp
  startDate: Date, // erp
  endDate: Date, // erp
  sort: Number,
  address: String,
  email: String,
  phone: String,
  phoneSecond: String,
  socialLink: String,
  facebookLink: String,
  profile: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  image3d: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  profileType: String,
  longitude: Number,
  latitude: Number,
  beautifulPlace: {
    type: Schema.Types.ObjectId,
    ref: "BeautifulPlace"
  },
  location: {
    type: {
      type: String,
      default: "Point"
    },
    coordinates: [Number, Number]
  },
  createdType: String,
  commercial: {
    type: Schema.Types.ObjectId,
    ref: "Commercial"
  },
  isCommercial: Boolean,
  commercialType: {
    type: Schema.Types.ObjectId,
    ref: "Reference"
  },
  commercialSubType: {
    type: Schema.Types.ObjectId,
    ref: "Reference"
  },
  videos: [{
    type: Schema.Types.ObjectId,
    ref: "Video"
  }],
  images: [{
    type: Schema.Types.ObjectId,
    ref: "Image"
  }],
  mainImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  coverImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  nearbyBeautifulPlaces: [{
    type: Schema.Types.ObjectId,
    ref: "BeautifulPlace"
  }],
  nearByMerchants: [{
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  }],
  relatedMerchants: [{
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  }],
  status: String,
  savesCount: {
    type: Number,
    default: 0
  },
  deletedAt: {
    type: Date,
    default: null
  },
  avgRate: {
    type: Number,
    default: 0
  },
  totalRates: {
    type: Number,
    default: 0
  },
  reviewReelUrl: String,
  promotionalVideoUrl: String,
  isAdminActive: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  merchantType: {
    type: String,
    default: null,
  },
  paymentEnabled: {
    type: Boolean,
    default: false
  },
  paymentExpiryDate: {
    type: Date,
    default: null
  },
  paymentPlan: {
    type: String,
    default: "free"
  },
  cancellationPolicy: {
    type: new Schema({
      rules: [{
        _id: false,
        days: { type: Number, required: true },
        percent: { type: Number, required: true },
      }],
    }, { _id: false }),
    default: null,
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

MerchantSchema.index({ location: "2dsphere" });

export const Merchant = mongoose.model<IMerchant>("Merchant", MerchantSchema);