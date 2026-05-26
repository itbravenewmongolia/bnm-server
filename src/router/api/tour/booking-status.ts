import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { NotfoundError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { TourBooking } from "../../../model/TourBooking";
import Joi from "joi";
import { TOUR_BOOKING_STATUS } from "../../../constant";
import { validate } from "../../../middlewares/validate.middleware";

const schema = Joi.object({
  note: Joi.string().max(500).optional().allow(null, ""),
  status: Joi.string().valid(...Object.values(TOUR_BOOKING_STATUS)).required()
})

type IBody = {
  note: string;
  status: string;
}
export const tourBookingStatusRouter = Router().put("/:id/status", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;
  const { note, status } = req.body as IBody
  const tourBooking = await TourBooking.findOne({ deletedAt: null, _id: id });

  if (!tourBooking) {
    return next(new NotfoundError("Олдсонгүй."));
  }

  tourBooking.set({
    note,
    status
  })
  await tourBooking.save();

  switch( status ) {
    case TOUR_BOOKING_STATUS.DONE: {

      break;
    }
    case TOUR_BOOKING_STATUS.CANCELED: {

      break;
    }
    case TOUR_BOOKING_STATUS.PAID: {

      break;
    }
    case TOUR_BOOKING_STATUS.PENDING: {

      break;
    }
    case TOUR_BOOKING_STATUS.NEW: {

      break;
    }
    default:
      break;
  }
  res.json(tourBooking);
});

export const apiTourBookingStatus: IApi = {
  uri: "/api/tour/booking-status/:id",
  method: "PUT",
  response: "ITour",
  description: "Tour get api",
  validations: ["Check admin"]
};