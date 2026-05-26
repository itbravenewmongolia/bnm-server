import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";
import { IReference } from "./Reference";

export interface ITourPricingOverview extends Document {
  name: string;
  description: string;
  prices: {
    price: number,
    description: string
  }[],
  type: IReference | string;
  mainImage: (IImage | string);
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const TourPricingOverviewSchema = new Schema<ITourPricingOverview>({
  name: String,
  description: String,
  prices: [{
    price: Number,
    description: String
  }],
  mainImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  type: {
    type: Schema.Types.ObjectId,
    ref: "Reference"
  },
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

TourPricingOverviewSchema.index({ createdAt: 1 });

export const TourPricingOverview = mongoose.model<ITourPricingOverview>("TourPricingOverview", TourPricingOverviewSchema);