import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";

export interface ITourPackage extends Document{
  title: string;
  type: string;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const TourPackageSchema = new Schema<ITourPackage>({
  title       : String,
  type       : String,
  deletedAt       : {
    type   : Date,
    default: null
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref : "Admin"
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref : "Admin"
  },
  deletedBy: {
    type: Schema.Types.ObjectId,
    ref : "Admin"
  },
}, {
  timestamps: true
});

TourPackageSchema.index({ createdAt: 1 });

export const TourPackage = mongoose.model<ITourPackage>("TourPackage", TourPackageSchema);