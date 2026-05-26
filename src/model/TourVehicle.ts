import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";

export interface ITourVehicle extends Document {
  name: string;
  description: string;
  capacity: String;
  bestFor: string;
  mainImage: (IImage | string);
  isActive: boolean;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const TourVehicleSchema = new Schema<ITourVehicle>({
  name: String,
  description: String,
  mainImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  capacity: String,
  bestFor: String,
  deletedAt: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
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

TourVehicleSchema.index({ createdAt: 1 });

export const TourVehicle = mongoose.model<ITourVehicle>("TourVehicle", TourVehicleSchema);