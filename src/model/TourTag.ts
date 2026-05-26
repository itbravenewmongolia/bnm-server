
import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";

export interface ITourTag extends Document {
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

const TourTagSchema = new Schema<ITourTag>({
  name: String,
  description: String,
  icon: String,
  mainImage: {
    type: Schema.Types.ObjectId,

    ref: "Image"
  },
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

TourTagSchema.index({ createdAt: 1 });

export const TourTag = mongoose.model<ITourTag>("TourTag", TourTagSchema);