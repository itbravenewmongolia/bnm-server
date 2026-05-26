import { NextFunction, Router } from "express";
import { erp, Request, Response } from "../../../middlewares/erp";
import { NotfoundError } from "../../../utils/error-handlers";
import { Product } from "../../../model/Product";

export const productDeleteRouter = Router().delete("/:id", erp, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const product = await Product.findOne({ _id: id, deletedAt: null });

  if (!product) {
    return next(new NotfoundError("Бараа олдсонгүй."));
  }

  await product.deleteOne();

  res.status(200).json({ success: true });
});
