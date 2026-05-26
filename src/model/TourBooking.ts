import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { ITour } from "./Tour";
import { TOUR_BOOKING_STATUS } from "../constant";
import { ITourVehicle } from "./TourVehicle";

export interface ITourBooking extends Document {
  tour: ITour | string,
  firstName: string,
  lastName: string,
  phone: string,
  contactInfos: {
    platFrom: string;
    value: string;
  }[],
  experiences: string[];
  travelDays: string;
  travelMonth: string;
  travelStyle: string;
  departureFromHome: Date,
  returnDate: Date,
  adultCount: number,
  childrenCount: number,
  intrested: string,
  activities: string,
  dietaryRestrictions: string,
  anythingElseWeShouldKnow: string,
  tourVehicle: ITourVehicle | string,
  isActive: boolean;
  type: string;
  status: string;
  note: string;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const TourBookingSchema = new Schema<ITourBooking>({
  tour: {
    type: Schema.Types.ObjectId,
    ref: "Tour"
  },
  firstName: String,
  lastName: String,
  phone: String,
  travelDays: String,
  travelMonth: String,
  travelStyle: String,
  contactInfos: [
    {
      platFrom: String,
      value: String
    }
  ],
  experiences: [String],
  tourVehicle: {
    type: Schema.Types.ObjectId,
    ref: "TourVehicle"
  },
  departureFromHome: Date,
  returnDate: Date,
  adultCount: Number,
  childrenCount: Number,
  intrested: String,
  activities: String,
  dietaryRestrictions: String,
  anythingElseWeShouldKnow: String,
  note: String,
  deletedAt: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  type: String,
  status: {
    type: String,
    defualt: TOUR_BOOKING_STATUS.NEW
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

TourBookingSchema.index({ createdAt: 1 });

export const TourBooking = mongoose.model<ITourBooking>("TourBooking", TourBookingSchema);