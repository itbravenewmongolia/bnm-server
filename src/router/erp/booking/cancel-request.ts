import { NextFunction, Router } from "express";
import { erp, Request, Response } from "../../../middlewares/erp";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError } from "../../../utils/error-handlers";
import { CancelRequest } from "../../../model/CancelRequest";
import { CANCEL_REQUEST_STATUS } from "../../../constant/CANCEL_REQUEST_STATUS";
import { setCancelledBookingStatus } from "../../../utils/bookings/set-cancelled-status";
import Joi from "joi";

const schema = Joi.object({
  status: Joi.string().required().valid(CANCEL_REQUEST_STATUS.CONFIRMED, CANCEL_REQUEST_STATUS.DECLINED),
  adminNote: Joi.string().optional().allow(null, ""),
});

type IBody = {
  status: string;
  adminNote?: string | null;
};

export const erpCancelRequestRouter = Router().put(
  "/:id/status",
  erp,
  validate(schema),
  async (req: Request, res: Response, next: NextFunction) => {
    const { status, adminNote }: IBody = req.body;
    const id = req.params.id;

    const cancelRequest = await CancelRequest.findById(id);

    if (!cancelRequest) {
      return next(new NotfoundError("Хүсэлт олдсонгүй."));
    }

    await cancelRequest.set({
      status,
      statusDate: new Date(),
      adminNote: adminNote ?? null,
    }).save();

    if (status === CANCEL_REQUEST_STATUS.CONFIRMED) {
      await setCancelledBookingStatus(`${cancelRequest.booking}`);
    }

    res.status(200).json({ success: true });
  }
);
