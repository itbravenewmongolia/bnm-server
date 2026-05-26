import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { ITourGroup } from "./TourGroup";

export interface ITourGroupUser extends Document {
  tourGroup: ITourGroup | string;
  firstName: string;
  lastName: string;
  phone: string;
  phoneSecond: string;
  email: string;
  schedule: string;
  description: string;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const TourGroupUserSchema = new Schema<ITourGroupUser>({
  tourGroup: {
    type: Schema.Types.ObjectId,
    ref: "TourGroup"
  },
  firstName: String,
  lastName: String,
  phone: String,
  phoneSecond: String,
  email: String,
  schedule: String,
  description: String,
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

TourGroupUserSchema.index({ createdAt: 1 });
export const TourGroupUser = mongoose.model<ITourGroupUser>("TourGroupUser", TourGroupUserSchema);