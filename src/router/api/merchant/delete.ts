import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { QueryOptions } from "mongoose";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { Merchant } from "../../../model/Merchant";

export const merchantDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;
  const merchant = await Merchant.findById(id);
  
  if (!merchant) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  await merchant.set({
    deletedAt: new Date(),
    deletedBy: req.admin
  }).save();

  res.status(200).json({
    success: true
  });
})

export const apiMerchantDelete: IApi = {
  uri: "/api/merchants/:id",
  method: "DELETE",
  response: {
    success: "true"
  },
  description: "Admin merchant delete api",
  validations: ["Check admin", "Check merchant"]
}