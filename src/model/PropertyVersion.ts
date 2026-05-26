import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IMerchant } from "./Merchant";
import { IProperty } from "./Property";
import { IPropertyTag } from "./PropertyTag";
import { IAdmin } from "./Admin";

export interface IPropertyVersion extends Document{
  code: string;
  property: IProperty | string;
  merchant: IMerchant | string;
  name: string;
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
  bathRoomsCount: number;
  bedsCount: number;
  price: number;
  maxPersonCount: number;
  checkInTime: string;
  checkOutTime: string;
  status: string;
  tags: (IPropertyTag | string)[];
  link: string;
  capacity: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const PropertyVersionSchema = new Schema<IPropertyVersion>({
  code: String,
  property: {
    type: Schema.Types.ObjectId,
    ref: "Property"
  },
  merchant: {
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  },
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
  deletedBy: {
    type: Schema.Types.ObjectId,
    ref: "Admin"
  },
  tags: [{
    type: Schema.Types.ObjectId,
    ref: "PropertyTag"
  }],
  link: String,
  capacity: Number,
}, {
  timestamps: true
});

export const PropertyVersion = mongoose.model<IPropertyVersion>("PropertyVersion", PropertyVersionSchema);
