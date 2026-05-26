import { Router, Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { Tour } from "../../../model/Tour";

export const beautifulPlaceTourFixRouter = Router().get(
  "/beautiful-place-tour-fix",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const places = await BeautifulPlace.find({ deletedAt: null })
        .select("_id name tours")
        .lean();

      const allTourIds = new Set<string>();
      for (const place of places) {
        const list = place.tours ?? [];
        for (const entry of Array.isArray(list) ? list : []) {
          const tourId = entry && typeof entry === "object" && "tour" in entry
            ? (entry as { tour?: unknown }).tour
            : null;
          if (tourId) allTourIds.add(String(tourId));
        }
      }

      const existingTours = await Tour.find({
        _id: { $in: Array.from(allTourIds).map((id) => new mongoose.Types.ObjectId(id)) },
        deletedAt: null,
      })
        .select("_id")
        .lean();

      const existingTourIds = new Set(existingTours.map((t) => String(t._id)));

      let updated = 0;
      for (const place of places) {
        const list = (place.tours ?? []) as { tour: unknown; sort: number }[];
        if (!Array.isArray(list) || list.length === 0) continue;

        const kept = list.filter((entry) => {
          const tourId = entry?.tour != null ? String(entry.tour) : "";
          return tourId && existingTourIds.has(tourId);
        });

        if (kept.length === list.length) continue;

        const doc = await BeautifulPlace.findById(place._id);
        if (!doc) continue;

        doc.set({ tours: kept });
        await doc.save();
        updated += 1;
      }

      res.status(200).json({
        message: "Removed non-existent or deleted tour refs from BeautifulPlace.tours",
        placesScanned: places.length,
        updated,
      });
    } catch (e) {
      next(e);
    }
  }
);
