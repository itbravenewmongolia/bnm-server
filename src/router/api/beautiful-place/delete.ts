import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { BeautifulPlace } from "../../../model/BeautifulPlace";

export const beautifulPlaceDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const beautifulPlace = await BeautifulPlace.findOne(filters);
  
  if (!beautifulPlace) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  await beautifulPlace.set({
    deletedAt: new Date(),
    deletedBy: req.admin
  }).save();

  res.status(200).json({
    success: true
  });
})

export const apiBeautifulPlaceDelete: IApi = {
  uri: "/api/beautiful-places/:id",
  method: "DELETE",
  response: {
    success: "true"
  },
  description: "Admin beautiful place delete api",
  validations: ["Check admin", "Check beautiful place"]
}