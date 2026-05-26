import { NextFunction, Router } from "express";
import { erp, Request, Response } from "../../../middlewares/erp";
import { NotfoundError } from "../../../utils/error-handlers";
import { Merchant } from "../../../model/Merchant";

export const merchantDeleteRouter = Router().delete("/:id", erp, async (req: Request, res: Response, next: NextFunction) => {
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