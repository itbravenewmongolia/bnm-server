import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";

export interface IImage extends Document {
  name: string;
  url: string;
  blurHash: string;
  height: number;
  width: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

export const ImageSchema = new Schema<IImage>({
  name: String,
  url: String,
  blurHash: String,
  height: Number,
  width: Number,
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

ImageSchema.index({ createdAt: 1 });

export const Image = mongoose.model<IImage>("Image", ImageSchema);
