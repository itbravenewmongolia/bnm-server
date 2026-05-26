import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IImage } from "./Image";

export interface IInfoCategory extends Document {
  _id: Schema.Types.ObjectId;
  createdBy: IUser;
  createdAt: Date;
  updatedBy: IUser;
  updatedAt: Date;
  deletedAt: Date;
  parents: IInfoCategory[] | Schema.Types.ObjectId[];
  parent: IInfoCategory | Schema.Types.ObjectId;
  children: IInfoCategory[] | Schema.Types.ObjectId[];
  name: string;
  description?: string;
  image: IImage | Schema.Types.ObjectId;
  images: IImage[] | Schema.Types.ObjectId[];
  sort: number;
  childCount: number;
  productCount: number;
  seenCount: number;
  isHome: boolean;
}

const InfoCategorySchema = new Schema<IInfoCategory>({
  createdBy: {
    type: Schema.Types.ObjectId,
    ref : "User"
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref : "User"
  },
  deletedAt: {
    type   : Date,
    default: null
  },
  parents: [{
    type   : Schema.Types.ObjectId,
    ref    : "InfoCategory",
    default: null
  }],
  parent: {
    type   : Schema.Types.ObjectId,
    ref    : "InfoCategory",
    default: null
  },
  children: [{
    type: Schema.Types.ObjectId,
    ref : "InfoCategory"
  }],
  isHome : Boolean,
  name   : String,
  description: String,
  image  : {
    type: Schema.Types.ObjectId,
    ref : "Image"
  },
  images: [{
    type: Schema.Types.ObjectId,
    ref : "Image"
  }],
  sort      : Number,
  childCount: {
    type   : Number,
    default: 0
  },
  productCount: {
    type   : Number,
    default: 0
  },
  seenCount: {
    type   : Number,
    default: 0
  },
}, {
  timestamps: true
});

InfoCategorySchema.pre("save", async function (){
  if (this.parent) {
    const parent = await InfoCategory.findOne({ deletedAt: null, _id: this.parent });
    const count = await InfoCategory.countDocuments({ parent: this.parent });
    await parent?.set({
      childCount: count
    }).save();
  }
});

InfoCategorySchema.index({ createdAt: 1 });

export const InfoCategory = mongoose.model<IInfoCategory>("InfoCategory", InfoCategorySchema);

export const InfoCategorySelect = {
  _id         : 1,
  createdBy   : 1,
  createdAt   : 1,
  updatedBy   : 1,
  updatedAt   : 1,
  deletedAt   : 1,
  parents     : 0,
  parent      : 0,
  children    : 0,
  name        : 1,
  description : 1,
  sort        : 1,
  childCount  : 1,
  productCount: 1,
  seenCount   : 1,
};