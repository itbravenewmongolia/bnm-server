import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IAdmin } from "./Admin";

export interface IPropertyTag extends Document{
  name: string;
  icon: string;
  selectedIcon: string;
  sort: number;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  deletedAt: Date;
}

const PropertyTagSchema = new Schema<IPropertyTag>({
  name        : String,
  icon        : String,
  selectedIcon: String,
  sort        : Number,
  deletedAt   : {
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
  }
}, {
  timestamps: true
});

export const PropertyTag = mongoose.model<IPropertyTag>("PropertyTag", PropertyTagSchema);