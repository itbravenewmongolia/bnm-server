import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { ObjectId } from "../../../helpers";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Tour } from "../../../model/Tour";
import { BeautifulPlace } from "../../../model/BeautifulPlace";
import { TourDay } from "../../../model/TourDay";

export const tourDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const tour = await Tour.findOne({ deletedAt: null, _id: ObjectId(id) });
  if (!tour) {
    return next(new ValidationError("Ангилал олдсонгүй."));
  }

  await tour.set({
    deletedAt: new Date()
  }).save();

  // option 1
  // const tourDays = await TourDay.find({
  //   tour: tour._id
  // })
  // let beautifulPlacesId = []
  // tourDays.map( p => {
  //   const bplcaces = p.beautifulPlaces.filter(boolean)
  //   beautifulPlacesId = [...(beautifulPlacesId || []), ...(bplcaces || []) ]
  // })
  // option 2 

  await BeautifulPlace.updateMany(
    { "tours.tour": tour._id },
    { $pull: { tours: { tour: tour._id } } }
  );

  res.json({ success: true });
});

export const apiTourDelete: IApi = {
  uri: "/api/tour/:id",
  method: "DELETE",
  response: "boolean",
  description: "Tour delete api",
  validations: ["Check admin", "Check id"]
};