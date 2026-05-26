import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { ITour } from "./Tour";

export interface ITourGroup extends Document {
  name: string;
  description: string;
  tour: ITour | string;
  isActive: boolean;
  type: string;
  experiences: string[];
  prices: {
    minUser: number;
    maxUser: number;
    perUserPrice: number;
  }[];
  price: number;
  defualtPrice: number;
  startDate: Date;
  endDate: Date;
  status: string,
  duration: number,
  touristCount: number,
  fillStatus: string,
  isSpecialPrice: boolean,
  specialPriceStartDate: Date;
  specialPriceEndDate: Date;
  specialPrice: {
    minUser: number;
    maxUser: number;
    perUserPrice: number;
  }[];
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const TourGroupSchema = new Schema<ITourGroup>({
  name: String,
  description: String,
  tour: {
    type: Schema.Types.ObjectId,
    ref: "Tour"
  },
  startDate: Date,
  endDate: Date,
  experiences: [String],
  prices: [
    {
      minUser: Number,
      maxUser: Number,
      perUserPrice: Number
    }
  ],
  status: {
    type: String,
    default: "Need 2 for guaranteed Departure"
  },
  duration: Number,
  fillStatus: {
    type: String,
    default: "Bookings open"
  },
  touristCount: {
    type: Number,
    default: 0
  },
  price: Number,
  defualtPrice: Number,
  specialPriceStartDate: Date,
  specialPriceEndDate: Date,
  specialPrice: [{
    minUser: Number,
    maxUser: Number,
    perUserPrice: Number,
  }],
  deletedAt: {
    type: Date,
    default: null
  },
  isSpecialPrice: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  type: String,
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

TourGroupSchema.index({ createdAt: 1 });
export const TourGroup = mongoose.model<ITourGroup>("TourGroup", TourGroupSchema);