import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IMerchant } from "./Merchant";
import { IPropertyVersion } from "./PropertyVersion";
import { IPropertyTag } from "./PropertyTag";
import { IAdmin } from "./Admin";

export interface IProperty extends Document {
  merchant: IMerchant | string;
  name: string;
  capacity: string;
  description: string;
  images: (IImage | string)[];
  mainImage: IImage | string;
  address: string;
  longitude: number;
  latitude: number;
  location: {
    type: "Point";
    coordinates: [number, number];
  };
  createdType: string;
  bathRoomsCount: number;
  bedsCount: number;
  price: number;
  maxPersonCount: number;
  checkInTime: string;
  checkOutTime: string;
  status: string;
  propertyVersion: IPropertyVersion | string;
  avgRate: number;
  totalRates: number;
  tags: (IPropertyTag | string)[];
  isAdminActive: boolean;
  isActive: boolean;
  savesCount: number;
  petAllowed: boolean;
  ratePlan: {
    basePrice: number;
    specialPrices: {
      startDate: Date;
      endDate: Date;
      applicableDays?: number[];
      perBedPrice: number;
      priority: number;
    }[];
  } | null;
  cancellationPolicy: {
    rules: { days: number; percent: number }[];
  } | null;

  createdBy: IAdmin | string;
  updatedBy: IAdmin | string;
  deletedBy: IAdmin | string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const PropertySchema = new Schema<IProperty>({
  merchant: {
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  },
  capacity: String,
  name: String,
  description: String,
  images: [{
    type: Schema.Types.ObjectId,
    ref: "Image"
  }],
  mainImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  address: String,
  longitude: Number,
  latitude: Number,
  location: {
    type: {
      type: String,
      default: "Point"
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    }
  },
  createdType: String,
  bathRoomsCount: Number,
  bedsCount: Number,
  price: Number,
  maxPersonCount: Number,
  checkInTime: String,
  checkOutTime: String,
  status: String,
  deletedAt: {
    type: Date,
    default: null
  },
  propertyVersion: {
    type: Schema.Types.ObjectId,
    ref: "PropertyVersion"
  },
  avgRate: {
    type: Number,
    default: 0
  },
  totalRates: {
    type: Number,
    default: 0
  },
  tags: [{
    type: Schema.Types.ObjectId,
    ref: "PropertyTag"
  }],
  isAdminActive: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  savesCount: {
    type: Number,
    default: 0
  },
  ratePlan: {
    basePrice: { type: Number },
    specialPrices: [{
      _id: false,
      startDate: { type: Date },
      endDate: { type: Date },
      applicableDays: [{ type: Number }],
      perBedPrice: { type: Number },
      priority: { type: Number, default: 1 },
    }],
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

PropertySchema.index({ location: "2dsphere" });

export const Property = mongoose.model<IProperty>("Property", PropertySchema);
