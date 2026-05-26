import mongoose, { Schema, Types } from "mongoose";
import { config } from "../config";
import { ICancelRequest, CancelRequestSchema } from "../model/CancelRequest";
import { Booking } from "../model/Booking";
import { BookingItem } from "../model/BookingItem";
import { IUser } from "../model/User";
import { IProperty } from "../model/Property";
import { IMerchant } from "../model/Merchant";

let erpConnectionPromise: Promise<mongoose.Connection> | null = null;

const getErpConnection = async () => {
  if (!config.ERP_DB_URI) {
    return null;
  }

  if (!erpConnectionPromise) {
    erpConnectionPromise = mongoose.createConnection(config.ERP_DB_URI).asPromise();
  }

  return erpConnectionPromise;
};

const MinimalUserSchema = new Schema(
  { firstName: String, lastName: String, phone: String, email: String },
  { timestamps: true, strict: false }
);

const MinimalBookingSchema = new Schema(
  {
    booking: { type: Schema.Types.ObjectId },
    code: String,
    days: Number,
    totalAmount: Number,
    amount: Number,
    discount: Number,
    startDate: Date,
    endDate: Date,
    status: String,
    statusDate: Date,
    deadline: Date,
    guestName: { type: String, default: null },
    guestPhone: { type: String, default: null },
    guestEmail: { type: String, default: null },
    cancellationPolicy: { type: Schema.Types.Mixed, default: null },
    property: { type: Schema.Types.ObjectId, ref: "Property" },
    merchant: { type: Schema.Types.ObjectId, ref: "Merchant" },
    user: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, strict: false }
);

const MinimalPropertySchema = new Schema(
  { name: String },
  { timestamps: true, strict: false }
);

const MinimalMerchantSchema = new Schema(
  { name: String },
  { timestamps: true, strict: false }
);

const getErpModel = async <T>(name: string, schema: Schema) => {
  const connection = await getErpConnection();
  if (!connection) return null;
  return (connection.models[name] || connection.model<T>(name, schema)) as mongoose.Model<T>;
};

export const syncCancelRequestToErp = async (cancelRequest: ICancelRequest) => {
  try {
    const bookingId = (cancelRequest.booking as any)?._id?.toString() ?? cancelRequest.booking?.toString();

    if (!bookingId) {
      console.error("[syncCancelRequestToErp] bookingId тодорхойгүй.");
      return;
    }

    const booking = await Booking.findById(bookingId).populate("user merchant");

    if (!booking) {
      console.error("[syncCancelRequestToErp] BA DB-д booking олдсонгүй:", bookingId);
      return;
    }

    // v2 booking-д property BookingItem-д байдаг, Booking-д биш
    const firstItem = await BookingItem.findOne({ booking: booking._id })
      .populate("property")
      .sort({ createdAt: 1 });

    const user = booking.user as IUser;
    const merchant = booking.merchant as IMerchant;
    const property = (booking.property as IProperty) || (firstItem?.property as IProperty) || null;

    if (user?._id) {
      const ErpUser = await getErpModel("User", MinimalUserSchema);
      if (ErpUser) {
        await ErpUser.findByIdAndUpdate(
          user._id,
          { firstName: user.firstName, lastName: user.lastName, phone: user.phone, email: user.email },
          { upsert: true, new: true }
        );
      }
    }

    if (property?._id) {
      const ErpProperty = await getErpModel("Property", MinimalPropertySchema);
      if (ErpProperty) {
        await ErpProperty.findByIdAndUpdate(
          property._id,
          { name: (property as any).name },
          { upsert: true, new: true }
        );
      }
    }

    if (merchant?._id) {
      const ErpMerchant = await getErpModel("Merchant", MinimalMerchantSchema);
      if (ErpMerchant) {
        await ErpMerchant.findByIdAndUpdate(
          merchant._id,
          { name: merchant.name },
          { upsert: true, new: true }
        );
      }
    }

    const ErpBooking = await getErpModel("Booking", MinimalBookingSchema);
    if (!ErpBooking) {
      console.error("[syncCancelRequestToErp] ERP Booking model авч чадсангүй.");
      return;
    }

    // ERP-д parent booking ID-г _id болгон хадгалдаг (1 booking per parent)
    let erpBooking = await ErpBooking.findById(new Types.ObjectId(bookingId));

    const bookingData = {
      code: (booking as any).code ?? firstItem?.code?.replace(/-\d+$/, ""),
      days: (booking as any).days ?? firstItem?.days,
      totalAmount: booking.totalAmount,
      amount: (booking as any).amount ?? booking.totalAmount,
      discount: (booking as any).discount ?? 0,
      startDate: booking.startDate,
      endDate: booking.endDate,
      status: booking.status,
      statusDate: (booking as any).statusDate ?? new Date(),
      deadline: (booking as any).deadline ?? null,
      guestName: (booking as any).guestName ?? (firstItem as any)?.guestName ?? null,
      guestPhone: (booking as any).guestPhone ?? (firstItem as any)?.guestPhone ?? null,
      guestEmail: (booking as any).guestEmail ?? (firstItem as any)?.guestEmail ?? null,
      cancellationPolicy: (booking as any).cancellationPolicy ?? null,
      property: property?._id ?? null,
      merchant: merchant?._id ?? booking.merchant,
      user: user?._id ?? booking.user,
    };

    if (erpBooking) {
      await ErpBooking.findByIdAndUpdate(erpBooking._id, { $set: bookingData });
    } else {
      erpBooking = await ErpBooking.findByIdAndUpdate(
        new Types.ObjectId(bookingId),
        bookingData,
        { upsert: true, new: true }
      );
    }

    const erpBookingId = erpBooking!._id;

    const ErpCancelRequest = await getErpModel<ICancelRequest>("CancelRequest", CancelRequestSchema);
    if (!ErpCancelRequest) return;

    await ErpCancelRequest.findByIdAndUpdate(
      cancelRequest._id,
      {
        _id: cancelRequest._id,
        user: cancelRequest.user,
        booking: erpBookingId,
        status: cancelRequest.status,
        statusDate: cancelRequest.statusDate,
        note: cancelRequest.note,
        refundAmount: cancelRequest.refundAmount,
        requestedBy: cancelRequest.requestedBy,
        bankCode: cancelRequest.bankCode ?? null,
        iban: cancelRequest.iban ?? null,
        bankAccountNumber: cancelRequest.bankAccountNumber ?? null,
        bankAccountName: cancelRequest.bankAccountName ?? null,
        deletedAt: cancelRequest.deletedAt ?? null,
      },
      { upsert: true, new: true }
    );

    console.log("[syncCancelRequestToErp] sync амжилттай. bookingId:", bookingId, "erpBookingId:", erpBookingId);
  } catch (err) {
    console.error("[syncCancelRequestToErp] алдаа:", err);
  }
};
