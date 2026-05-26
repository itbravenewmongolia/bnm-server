import { NextFunction, Router } from "express";
import { QueryOptions } from "mongoose";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { PaymentMethod } from "../../../model/PaymentMethod";
import { NotfoundError } from "../../../utils/error-handlers";

export const paymentMethodGetRouter = Router().get("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null,
  };

  const paymentMethod = await PaymentMethod.findOne(filters).populate({
    model: "Image",
    path: "image"
  })

  if (!paymentMethod) {
    return next(new NotfoundError("Төлбөрийн хэрэгсэл олдсонгүй."));
  }

  res.status(200).json(paymentMethod);
});

export const apiPaymentMethodGet: IApi = {
  uri: "/api/payment-methods/:id",
  method: "GET",
  response: "IPaymentMethod",
  description: "Admin payment method get api",
  validations: ["Check admin"],
};
