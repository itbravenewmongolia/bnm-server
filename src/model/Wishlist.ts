import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./User";
import { IBeautifulPlace } from "./BeautifulPlace";
import { IMerchant } from "./Merchant";
import { ITour } from "./Tour";

export interface IWishlist extends Document {
  user: IUser | string;
  type: string;
  merchant: IMerchant | string;
  beautifulPlace: IBeautifulPlace | string;
  tour: ITour | string;
  createdAt: Date;
  deletedAt: Date;
}

const WishlistSchema = new Schema<IWishlist>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  type: {
    type: String,
    enum: ["Accommodation", "Destinations", "Events", "Tours", "Commercial"]
  },
  merchant: {
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  },
  beautifulPlace: {
    type: Schema.Types.ObjectId,
    ref: "BeautifulPlace"
  },
  deletedAt: {
    type: Date,
    default: null
  },
}, {
  timestamps: true
});

WishlistSchema.index({
  user: 1
});

WishlistSchema.index({
  property: 1
});

export const Wishlist = mongoose.model<IWishlist>("Wishlist", WishlistSchema);