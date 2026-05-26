import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { CANCEL_REQUEST_STATUS } from "../../../constant/CANCEL_REQUEST_STATUS";
import { validate } from "../../../middlewares/validate.middleware";
import { CancelRequest } from "../../../model/CancelRequest";
import { IApi } from "../../pub/documentation/get-apis";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  page: Joi.string().required(),
  limit: Joi.string().required(),
  status: Joi.string().optional().allow(null).valid(CANCEL_REQUEST_STATUS.CONFIRMED, CANCEL_REQUEST_STATUS.DECLINED, CANCEL_REQUEST_STATUS.PENDING)
});

export const bookingCancelRequestsRouter = Router().get("/cancel/requests", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    page,
    limit,
    status
  } = req.query as {
    page: string,
    limit: string,
    status?: string | null,
  };

  const filters: QueryOptions = {};

  if (status) {
    filters.status = status;
  }

  const count = await CancelRequest.countDocuments(filters);

  const rows = await CancelRequest.find(filters)
    .sort({
      _id: -1
    })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate([{
      path: "user",
      model: "User",
    }, {
      path: "booking",
      model: "Booking"
    }]);

  res.status(200).json({
    count: count,
    rows: rows
  });
})

export const apiBookingCancelRequests: IApi = {
  uri: "/api/bookings/cancel/requests",
  method: "GET",
  query: {
    page: "number",
    limit: "number",
    status: "CONFIRMED | PENDING | null"
  },
  response: {
    count: "number",
    rows: "ICancelRequest[]"
  },
  description: "Admin bookings cancel requests api",
  validations: ["Check admin"]
}