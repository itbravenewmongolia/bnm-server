import mongoose, { Document, Schema } from "mongoose";
import { IProperty } from "./Property";
import { IMerchant } from "./Merchant";
import { IBooking } from "./Booking";
import { IBookingItem } from "./BookingItem";
import { IAdmin } from "./Admin";

export interface IPropertyCalendar extends Document {
  type: string;
  property: IProperty | string;
  merchant: IMerchant | string;
  date: Date;
  booking: IBooking | string;
  bookingItem?: IBookingItem | string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
  deletedBy: IAdmin | string;
}

const PropertyCalendarSchema = new Schema<IPropertyCalendar>({
  type: String,
  property: {
    type: Schema.Types.ObjectId,
    ref: "Property"
  },
  merchant: {
    type: Schema.Types.ObjectId,
    ref: "Merchant"
  },
  date: Date,
  booking: {
    type: Schema.Types.ObjectId,
    ref: "Booking"
  },
  bookingItem: {
    type: Schema.Types.ObjectId,
    ref: "BookingItem"
  },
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

PropertyCalendarSchema.index(
  { property: 1, date: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null } }
);

export const PropertyCalendar = mongoose.model<IPropertyCalendar>("PropertyCalendar", PropertyCalendarSchema);
