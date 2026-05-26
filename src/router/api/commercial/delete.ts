import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Commercial } from "../../../model/Commercial";

export const commercialDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  
  const filters: QueryOptions = {
    _id      : id,
    deletedAt: null
  };

  const commercial = await Commercial.findOne(filters);
  
  if (!commercial) {
    return next(new NotfoundError("Олдсонгүй!."));
  }

  await commercial.set({
    deletedAt: new Date(),
    deletedBy: req.admin
  }).save();

  res.status(200).json({
    success: true
  });
})

export const apiCommercialDelete: IApi = {
  uri: "/api/commercials/:id",
  method: "DELETE",
  response: {
    success: "true"
  },
  description: "Admin commercial delete api",
  validations: ["Check admin", "Check commercial id"]
}