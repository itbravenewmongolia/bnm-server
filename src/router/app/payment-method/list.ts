import { NextFunction, Router } from "express";
import { appAuth, Request, Response } from "../../../middlewares/user-auth";
import { PaymentMethod } from "../../../model/PaymentMethod";
import { IApi } from "../../pub/documentation/get-apis";

export const paymentMethodListRouter = Router().get("/", appAuth(false), async (req: Request, res: Response, next: NextFunction) => {
  const rows = await PaymentMethod.find({
    deletedAt: null,
    isActive: true,
  }).sort({
    _id: -1,
  }).populate({
    model: "Image",
    path: "image"
  })

  res.status(200).json(rows);
});

export const appPaymentMethodList: IApi = {
  uri: "/app/payment-methods",
  method: "GET",
  response: "IPaymentMethod[]",
  description: "App payment method list api",
  validations: [],
};