import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Banner } from "../../../model/Banner";

export const bannerDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null
  };

  const banner = await Banner.findOne(filters);

  if (!banner) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  await banner.set({
    deletedAt: new Date(),
    deletedBy: req.admin,
    isActive: false
  }).save();

  res.status(200).json({
    success: true
  });
})

export const apiBannerDelete: IApi = {
  uri: "/api/banners/:id",
  method: "DELETE",
  response: {
    success: "true"
  },
  description: "Admin banner delete api",
  validations: ["Check admin", "Check banner"]
}