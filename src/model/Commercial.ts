import mongoose, { Document, Schema } from "mongoose";
import { IProperty } from "./Property";
import { IUser } from "./User";
import { IAdmin } from "./Admin";
import { IMerchant } from "./Merchant";
import { IReference } from "./Reference";
import { IImage } from "image-size/dist/types/interface";

export interface ICommercial extends Document {
  name: string;
  type: IReference | string;
  description: string;
  sort: number;
  imagePosition: string;
  mainImage: IImage | string;
  status: string;
  statusDate: Date;
  search: string;
  createdBy: IUser | string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const CommercialSchema = new Schema<ICommercial>({
  name: String,
  type: {
    type: Schema.Types.ObjectId,
    ref: "Reference"
  },
  imagePosition: String,
  sort: Number,
  description: String,
  mainImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  status: String,
  statusDate: Date,
  search: String,
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  deletedAt: {
    type: Date,
    default: null
  },
  deletedBy: {
    type: Schema.Types.ObjectId,
    ref: "Admin"
  },
}, {
  timestamps: true
});

CommercialSchema.index({ createdAt: 1 });
export const Commercial = mongoose.model<ICommercial>("Commercial", CommercialSchema);