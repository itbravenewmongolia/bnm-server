import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Feature } from "../../../model/Feature";

export const featureDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const feature = await Feature.findOne(filters);
  
  if (!feature) {
    return next(new NotfoundError("Таны оруулсан мэдээлэл олдсонгүй."));
  }

  await feature.deleteOne();

  res.status(200).json({
    success: true
  });
})

export const apiFeatureDelete: IApi = {
  uri: "/api/features/:id",
  method: "DELETE",
  response: {
    success: "true"
  },
  description: "Admin feature delete api",
  validations: ["Check admin", "Check feature"]
}