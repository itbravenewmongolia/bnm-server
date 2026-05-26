import mongoose, { Document, Schema } from "mongoose";
import { IAdmin } from "./Admin";

export interface ILastCode extends Document {
  lastCode: string,
  sequence: number,
  type: string,
  changedAt: Date,
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const LastCodeSchema = new Schema<ILastCode>({
  lastCode: String,
  sequence: Number,
  type    : {
    type: String
  },
  changedAt: Date,
  deletedAt: {
    type: Date,
    default: null
  },
  deletedBy: {
    type: Schema.Types.ObjectId,
    ref : "Admin"
  },
}, {
  timestamps: true
});

export const LastCode = mongoose.model<ILastCode>("LastCode", LastCodeSchema);