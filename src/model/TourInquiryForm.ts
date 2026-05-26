import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { ITour } from "./Tour";
import { ITourPackage } from "./TourPackage";
import { IReference } from "./Reference";

export interface ITourInquiryFrom extends Document{
  tour: ITour | string;
  name: string;
  email: string;
  phoneNumber: string;
  numberOfAdults: number;
  numberOfChildren: number;
  startDate: Date;
  endDate: Date;
  tourPackage: ITourPackage | string;
  communication: {
    type: IReference | string;
    link: string;
    description: string;
    name: string;
  }[];
  additionalActivities: string;
  dietary: string;
  additionalCommentAndQuestions: string;
  createdBy: IAdmin | string,
  updatedBy: IAdmin | string,
  deletedBy: IAdmin | string,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}

const TourInquiryFromSchema = new Schema<ITourInquiryFrom>({
  tour: {
    type: Schema.Types.ObjectId,
    ref : "Tour"
  },
  name       : String,
  email: String,
  phoneNumber: String,
  numberOfAdults: Number,
  numberOfChildren: Number,
  startDate: Date,
  endDate: Date,
  tourPackage: {
    type: Schema.Types.ObjectId,
    ref : "TourPackage"
  },
  communication: [{
    type: {
      type: Schema.Types.ObjectId,
      ref : "Reference"
    },
    link: String,
    description: String,
    name: String
  }],
  additionalActivities: String,
  dietary: String,
  additionalCommentAndQuestions: String,
  deletedAt: {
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

TourInquiryFromSchema.index({ createdAt: 1 });

export const TourInquiryFrom = mongoose.model<ITourInquiryFrom>("TourInquiryFrom", TourInquiryFromSchema);