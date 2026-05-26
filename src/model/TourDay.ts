import mongoose, { Document, Schema } from "mongoose";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";
import { ITourActivities } from "./TourActivities";
import { IBeautifulPlace } from "./BeautifulPlace";

export interface ITourDay extends Document {
  _id: Schema.Types.ObjectId,
  name: string;
  dayName: string;
  description: string;
  travelDistance: number;
  travelHour: number;
  travelMinutes: number;
  tourActivities: (ITourActivities | string)[];
  beautifulPlaces: (IBeautifulPlace | string)[];
  images: (IImage | string)[];
  mainImage: (IImage | string);
  isActive: boolean;
  que: {
    sort: number;
    field: string;
    name: string;
    description: string;
    tourActivities: ITourActivities | string;
    beautifulPlace: IBeautifulPlace | string;
  }
  breakFast: string;
  lunch: string;
  dinner: string;
  overNight: string;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const TourDaySchema = new Schema<ITourDay>({
  name: String,
  dayName: String,
  description: String,
  travelDistance: Number,
  travelHour: Number,
  travelMinutes: Number,
  breakFast: String,
  lunch: String,
  dinner: String,
  overNight: String,
  beautifulPlaces: [{
    type: Schema.Types.ObjectId,
    ref: "BeautifulPlace"
  }],
  tourActivities: [{
    type: Schema.Types.ObjectId,
    ref: "TourActivities"
  }],
  que: [{
    sort: Number,
    field: String,
    name: String,
    description: String,
    tourActivities: {
      type: Schema.Types.ObjectId,
      ref: "TourActivities"
    },
    beautifulPlace: {
      type: Schema.Types.ObjectId,
      ref: "BeautifulPlace"
    },
  }],
  images: [{
    type: Schema.Types.ObjectId,
    ref: "Image"
  }],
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

TourDaySchema.index({ createdAt: 1 });

export const TourDay = mongoose.model<ITourDay>("TourDay", TourDaySchema);