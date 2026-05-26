import mongoose, {Document,Schema } from "mongoose";
import { IAdmin } from "./Admin";

export interface IReference extends Document{
  parent : IReference | string;
  type : string;
  name : string;
  sort : number;
  description : string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const ReferenceSchema = new Schema<IReference>({
  parent: {
    type: Schema.Types.ObjectId,
    ref : "Reference"
  },
  type: {
    type: String,
  },
  name: {
    type: String,
  },
  sort: {
    type: Number,
  },
  description: {
    type: String,
  },
  deletedAt: {
    type: Date,
    default: null
  },
  deletedBy: {
    type: Schema.Types.ObjectId,
    ref : "Admin"
  },
},
{
  timestamps: true
});

export const Reference = mongoose.model<IReference>("Reference", ReferenceSchema);