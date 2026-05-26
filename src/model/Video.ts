import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";

export interface IVideo extends Document {
  title: string;
  description: string;
  url: string;
  createdAt: Date;
  updatedAt: Date;
  width: number;
  height: number;
  duration: number;
  thumbnail: string;
  blurhash: string;
  image: string;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

export const VideoSchema = new Schema<IVideo>({
  title: String,
  description: String,
  url: String,
  width: Number,
  height: Number,
  duration: Number,
  thumbnail: String,
  blurhash: String,
  image: String,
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

VideoSchema.index({ createdAt: 1 });

export const Video = mongoose.model<IVideo>("Video", VideoSchema);
