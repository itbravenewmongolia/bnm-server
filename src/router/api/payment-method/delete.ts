import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { IApi } from "../../pub/documentation/get-apis";
import { PaymentMethod } from "../../../model/PaymentMethod";
import { NotfoundError } from "../../../utils/error-handlers";

export const paymentMethodDeleteRouter = Router().delete("/:id", auth, async (req: Request, res: Response, next: NextFunction) => {
  const id = req.params.id;

  const paymentMethod = await PaymentMethod.findOne({
    _id: id,
    deletedAt: null,
  });

  if (!paymentMethod) {
    return next(new NotfoundError("Төлбөрийн хэрэгсэл олдсонгүй."));
  }

  await paymentMethod.set({
    deletedAt: new Date(),
    deletedBy: req.admin,
  }).save();

  res.status(200).json({
    success: true,
  });
});

export const apiPaymentMethodDelete: IApi = {
  uri: "/api/payment-methods/:id",
  method: "DELETE",
  response: {
    success: "true",
  },
  description: "Admin payment method delete api",
  validations: ["Check admin"],
};
