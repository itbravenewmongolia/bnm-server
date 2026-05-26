import mongoose, { Document, Schema } from "mongoose";

export interface IContact extends Document {
  email: string;
  name: string;
  region: string;
  to: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactSchema = new Schema<IContact>(
  {
    email: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    region: {
      type: String,
      required: true,
    },
    to: String
  },
  {
    timestamps: true,
  }
);

ContactSchema.index({ createdAt: 1 });
export const Contact = mongoose.model<IContact>("Contact", ContactSchema);
