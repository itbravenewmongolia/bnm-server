import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { IProperty } from "./Property";

export interface IPropertyPrice extends Document {
  property: IProperty | string;
  defultPrice: number;
  perRoomPrice: number;
  roomCount: number;
  singleBedPrice: number;
  childPrice: number;
  startDate: Date;
  endDate: Date;

  isActive: boolean;
  savesCount: number;
  createdBy: IAdmin | string;
  updatedBy: IAdmin | string;
  deletedBy: IAdmin | string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const PropertyPriceSchema = new Schema<IPropertyPrice>({
  property: {
    type: Schema.Types.ObjectId,
    ref: "Property",
    required: true
  },
  defultPrice: {
    type: Number,
    required: true
  },
  perRoomPrice: {
    type: Number,
    required: true
  },
  roomCount: {
    type: Number,
    required: true
  },
  singleBedPrice: {
    type: Number,
    required: true
  },
  childPrice: {
    type: Number,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  deletedAt: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  savesCount: {
    type: Number,
    default: 0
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

PropertyPriceSchema.index({ location: "2dsphere" });

export const PropertyPrice = mongoose.model<IPropertyPrice>("PropertyPrice", PropertyPriceSchema);
