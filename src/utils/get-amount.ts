import { IProperty } from "../model/Property";
import { IMerchant } from "../model/Merchant";
import { Merchant } from "../model/Merchant";
import { MERCHANT_TYPE } from "../constant/MERCHANT_TYPE";

const toUtcDayTs = (date: Date | string): number => {
  const d = new Date(date);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

const getPriceForDate = (property: IProperty, dateTs: number): number => {
  const ratePlan = property.ratePlan;

  if (!ratePlan || typeof ratePlan.basePrice !== "number") {
    console.log(`[getPriceForDate] No ratePlan or basePrice not number. ratePlan=${JSON.stringify(ratePlan)}, using property.price=${property.price}`);
    return property.price || 0;
  }

  const dayOfWeek = new Date(dateTs).getUTCDay();

  const specials = Array.from(ratePlan.specialPrices ?? []) as {
    startDate: Date | string;
    endDate: Date | string;
    applicableDays?: number[];
    perBedPrice: number;
    priority?: number;
  }[];

  const matchingSpecials = specials.filter((sp) => {
    const startTs = toUtcDayTs(sp.startDate);
    const endTs = toUtcDayTs(sp.endDate);
    if (dateTs < startTs || dateTs > endTs) return false;
    if (sp.applicableDays && sp.applicableDays.length > 0) {
      return sp.applicableDays.includes(dayOfWeek);
    }
    return true;
  });

  console.log(`[getPriceForDate] date=${new Date(dateTs).toISOString().slice(0, 10)}, basePrice=${ratePlan.basePrice}, specials=${specials.length}, matching=${matchingSpecials.length}`);

  if (!matchingSpecials.length) {
    return ratePlan.basePrice;
  }

  // Priority-аар эрэмбэлж хамгийн өндөр priority-г авна
  matchingSpecials.sort((a, b) => (b.priority ?? 1) - (a.priority ?? 1));
  return matchingSpecials[0].perBedPrice;
};

export const getAmount = async (property: IProperty, startDate: Date, endDate: Date) => {
  const dates = getDatesBetween(startDate, endDate);

  let isHotel = false;
  const existingType = (property.merchant as IMerchant)?.merchantType;
  if (existingType) {
    isHotel = existingType === MERCHANT_TYPE.HOTEL;
  } else if (property.merchant) {
    const merchantId = (property.merchant as IMerchant)?._id ?? property.merchant;
    const found = await Merchant.findById(merchantId).select("merchantType").lean();
    isHotel = found?.merchantType === MERCHANT_TYPE.HOTEL;
  }

  const beds = isHotel ? 1 : Math.max(0, Number(property.bedsCount) || 0);

  let amount = 0;

  for (const dateStr of dates) {
    const dateTs = toUtcDayTs(dateStr);
    amount += getPriceForDate(property, dateTs) * beds;
  }

  const discount = 0;

  return {
    amount,
    discount,
    totalAmount: amount - discount,
  };
};

export const getDatesBetween = (startDate: Date, endDate: Date): string[] => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const dates: string[] = [];

  while (start < end) {
    dates.push(start.toISOString());
    start.setUTCDate(start.getUTCDate() + 1);
  }

  return dates;
};
