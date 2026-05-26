import { Router } from "express";
import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { Tour } from "../../../model/Tour";
import { TourDay } from "../../../model/TourDay";

export const daysFixRouter = Router().get("/days-fix", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tours = await Tour.find({ deletedAt: null })
      .select("_id tourDays")
      .lean();

    const placeToTours: Map<string, { tour: mongoose.Types.ObjectId; sort: number }[]> = new Map();

    for (const tour of tours) {
      const rawDays = (tour.tourDays ?? []) as unknown[];
      const tourDayIds = rawDays
        .map((d) => (d != null ? new mongoose.Types.ObjectId(String(d)) : null))
        .filter((id): id is mongoose.Types.ObjectId => id != null);
      if (tourDayIds.length === 0) continue;

      const tourDays = await TourDay.find({ _id: { $in: tourDayIds }, deletedAt: null })
        .select("beautifulPlaces que")
        .lean();

      const dayIndexById = new Map(tourDayIds.map((id, i) => [id.toString(), i]));

      for (const day of tourDays) {
        const dayId = day._id != null ? String(day._id) : "";
        const daySort = dayIndexById.get(dayId) ?? 0;
        const placeIds = new Set<string>();

        const bpList = day.beautifulPlaces ?? [];
        for (const id of Array.isArray(bpList) ? bpList : []) {
          if (id) placeIds.add(String(id));
        }
        const queList = day.que ?? [];
        for (const q of Array.isArray(queList) ? queList : []) {
          const bid = q && typeof q === "object" && "beautifulPlace" in q ? (q as { beautifulPlace?: unknown }).beautifulPlace : null;
          if (bid) placeIds.add(String(bid));
        }

        const tourId = new mongoose.Types.ObjectId(String(tour._id));
        for (const placeId of placeIds) {
          const list = placeToTours.get(placeId) ?? [];
          const hasTour = list.some((e) => e.tour.toString() === tourId.toString());
          if (!hasTour) {
            list.push({ tour: tourId, sort: daySort });
            placeToTours.set(placeId, list);
          }
        }
      }
    }

    const placeIds = Array.from(placeToTours.keys());
    const places = await BeautifulPlace.find({ _id: { $in: placeIds } });

    let updated = 0;
    for (const place of places) {
      const id = place._id.toString();
      const toursList = placeToTours.get(id) ?? [];
      const sorted = [...toursList].sort((a, b) => a.sort - b.sort);
      place.set({
        tours: sorted.map((e) => ({ tour: e.tour, sort: e.sort })),
      });
      await place.save();
      updated += 1;
    }

    res.status(200).json({
      message: "BeautifulPlace tours synced from tour days",
      updated,
      placesWithTours: placeToTours.size,
    });
  } catch (e) {
    next(e);
  }
});
