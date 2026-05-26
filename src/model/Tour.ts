import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";
import { IImage } from "./Image";
import { ITourDay } from "./TourDay";
import { ITourPackage } from "./TourPackage";
import { ITourVehicle } from "./TourVehicle";
import { ITourPricingOverview } from "./TourPricingOverview";
import { ITourTag } from "./TourTag";

export interface ITour extends Document {
  parent: ITour | null;
  tourTags: (ITourTag | string)[];
  name: string;
  description: string;
  images: (IImage | string)[];
  mainImage: IImage | string;
  profile?: IImage | string | null;
  duration: string;
  location?: string;
  priceBasic?: string; // change
  priceWithGuide: string; // change
  priceWithGuideStay: string; // change
  priceFullPackage: string; // change
  highlights: {
    title: string;
    description: string;
    type: string;
    image?: IImage | string | null;
    images: (IImage | string)[];
  }[];
  date: string;
  videoLink: string;
  tourDays: (ITourDay | string)[];
  tourVehicles: (ITourVehicle | string)[];
  pricingOverview: string;
  packages: (ITourPricingOverview | string)[];
  tourPackageInclusions: (ITourPackage | string)[];
  tourPackageExclusions: (ITourPackage | string)[];
  isActive: boolean;
  savesCount: number;
  type: string;
  createdBy: IAdmin | string;
  updatedBy: IAdmin | string;
  deletedBy: IAdmin | string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}
const HighlightSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    image: {
      type: Schema.Types.ObjectId,
      ref: "Image",
      default: null,
    },
    images: [
      {
        type: Schema.Types.ObjectId,
        ref: "Image",
      }
    ],
  },
  { _id: false }
);

const TourSchema = new Schema<ITour>({
  parent: {
    type: Schema.Types.ObjectId,
    ref: "Tour"
  },
  tourTags: [{
    type: Schema.Types.ObjectId,
    ref: "TourTag"
  }],
  name: String,
  description: String,
  images: [{
    type: Schema.Types.ObjectId,
    ref: "Image"
  }],
  mainImage: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: "Image"
  },
  duration: String,
  location: String,
  priceBasic: String,
  priceWithGuide: String,
  priceWithGuideStay: String,
  priceFullPackage: String,
  highlights: {
    type: [HighlightSchema],
    default: [],
  },
  date: String,
  videoLink: String,
  tourDays: [
    {
      type: Schema.Types.ObjectId,
      ref: "TourDay"
    }
  ],
  tourVehicles: [{
    type: Schema.Types.ObjectId,
    ref: "TourVehicle"
  }],
  pricingOverview: String,
  packages: [
    {
      type: Schema.Types.ObjectId,
      ref: "TourPricingOverview"
    }
  ],
  tourPackageInclusions: [
    {
      type: Schema.Types.ObjectId,
      ref: "TourPackage"
    }
  ],
  tourPackageExclusions: [
    {
      type: Schema.Types.ObjectId,
      ref: "TourPackage"
    }
  ],
  savesCount: {
    type: Number,
    default: 0
  },
  deletedAt: {
    type: Date,
    default: null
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

TourSchema.index({ createdAt: 1 });

export const Tour = mongoose.model<ITour>("Tour", TourSchema);
