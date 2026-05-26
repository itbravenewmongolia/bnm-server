import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IImage } from "./Image";
import { IAdmin } from "./Admin";

export interface INotification extends Document {
  user: string | IUser;
  title: string;
  description: string;
  objectType: string;
  object: string;
  objectImage: IImage;
  type: string;
  hasGetItem: boolean,
  hasSeenList: boolean,
  sent: boolean,
  sentAt: Date | null,
  sendError: string | null,
  mergedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const NotificationSchema = new Schema<INotification>({
  user: {
    type: Schema.Types.ObjectId,
    ref : "User"
  },
  title      : String,
  description: String,
  objectType : String,
  object     : String,
  objectImage: {
    type: Schema.Types.ObjectId,
    ref : "Image"
  },
  type      : String,
  hasGetItem: {
    type   : Boolean,
    default: false
  },
  hasSeenList: {
    type   : Boolean,
    default: false
  },
  sent     : Boolean,
  sentAt   : Date,
  sendError: String,
  mergedAt : Date,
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

export const Notification = mongoose.model<INotification>("Notification", NotificationSchema);