import { NextFunction, Router } from "express";
import { erp, Request, Response } from "../../../middlewares/erp";
import { NotfoundError } from "../../../utils/error-handlers";
import { Service } from "../../../model/Service";

export const serviceDeleteRouter = Router().delete("/:id", erp, async (req: Request, res: Response, next: NextFunction) => {
  const id: string = req.params.id;

  const service = await Service.findOne({ _id: id, deletedAt: null });

  if (!service) {
    return next(new NotfoundError("Үйлчилгээ олдсонгүй."));
  }

  await service.deleteOne();

  res.status(200).json({ success: true });
});
