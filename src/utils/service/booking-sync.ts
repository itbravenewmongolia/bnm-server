import axios, { AxiosError } from "axios";
import jwt from "jsonwebtoken";
import { config } from "../../config";

const logSyncError = (label: string, err: unknown) => {
  if (err instanceof AxiosError) {
    console.error(`[sync] ${label} HTTP алдаа:`, {
      status: err.response?.status,
      url: err.config?.url,
      data: err.response?.data,
      message: err.message,
    });
  } else {
    console.error(`[sync] ${label} алдаа:`, err);
  }
};

export type BookingSyncItem = {
  property: string;
  propertyVersion?: string | null;
  merchant: string;
  booking: string;
  bookingItem?: string | null;
  dates: Date[];
  user?: string | null;
  guestName?: string | null;
  guestPhone?: string | null;
  guestEmail?: string | null;
  code: string;
  days: number;
  amount: number;
  totalAmount: number;
  discount: number;
  currency: string;
  startDate: Date;
  endDate: Date;
  status: string;
  statusDate: Date;
  deadline: Date;
  search: string;
  cancellationPolicy?: { rules: { days: number; percent: number }[] } | null;
};

export const syncBookingToErp = async (items: BookingSyncItem[]) => {
  if (!config.ERP_URL || !config.JWT_ERP_SECRET) {
    console.warn("[sync] ERP_URL эсвэл JWT_ERP_SECRET тохируулагдаагүй байна.");
    return;
  }

  try {
    const token = jwt.sign({}, config.JWT_ERP_SECRET, { expiresIn: "1h" });
    await axios.post(
      `${config.ERP_URL}/erp/bookings/book`,
      { items },
      { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
    );
    console.log("[sync] booking ERP-д sync амжилттай. items:", items.length);
  } catch (err) {
    logSyncError("syncBookingToErp", err);
    throw err;
  }
};

export const syncBookingCancelToErp = async (bookingId: string) => {
  if (!config.ERP_URL || !config.JWT_ERP_SECRET) {
    return;
  }

  try {
    const token = jwt.sign({}, config.JWT_ERP_SECRET, { expiresIn: "1h" });
    await axios.post(
      `${config.ERP_URL}/erp/bookings/cancel`,
      { booking: bookingId },
      { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
    );
  } catch (err) {
    logSyncError("syncBookingCancelToErp", err);
    throw err;
  }
};

export const syncBookingStatusToErp = async (bookingId: string, status: string, statusDate: Date) => {
  if (!config.ERP_URL || !config.JWT_ERP_SECRET) {
    return;
  }

  try {
    const token = jwt.sign({}, config.JWT_ERP_SECRET, { expiresIn: "1h" });
    await axios.post(
      `${config.ERP_URL}/erp/bookings/status`,
      { booking: bookingId, status, statusDate },
      { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
    );
  } catch (err) {
    logSyncError("syncBookingStatusToErp", err);
    throw err;
  }
};
