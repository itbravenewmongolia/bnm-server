
import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";

export interface ITourActivities extends Document{
  _id: Schema.Types.ObjectId,
  name: string;
  description: string;
  mainImage: (IImage | string);
  icon: string;
  isActive: boolean;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const TourActivitiesSchema = new Schema<ITourActivities>({
  name       : String,
  description: String,
  icon       : String,
  mainImage: {
    type: Schema.Types.ObjectId,
    
    ref : "Image"
  },
  deletedAt: {
    type   : Date,
    default: null
  },
  isActive: {
    type   : Boolean,
    default: true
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

TourActivitiesSchema.index({ createdAt: 1 });

export const TourActivities = mongoose.model<ITourActivities>("TourActivities", TourActivitiesSchema);