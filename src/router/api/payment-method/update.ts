import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { validate } from "../../../middlewares/validate.middleware";
import { PaymentMethod } from "../../../model/PaymentMethod";
import { IApi } from "../../pub/documentation/get-apis";
import { IImage, Image } from "../../../model/Image";
import { QueryOptions } from "mongoose";
import Joi from "joi";

const schema = Joi.object({
  name: Joi.string().required(),
  code: Joi.string().required(),
  image: Joi.string().optional().allow(null, ""),
  isActive: Joi.boolean().required(),
});

type IBody = {
  name: string;
  code: string;
  image?: string | null;
  isActive: boolean;
}

export const paymentMethodUpdateRouter = Router().put("/:id", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    code,
    image: rawImage,
    isActive,
  }: IBody = req.body;

  const id = req.params.id;

  const filters: QueryOptions = {
    _id: id,
    deletedAt: null,
  };

  let paymentMethod = await PaymentMethod.findOne(filters);

  if (!paymentMethod) {
    return next(new NotfoundError("Төлбөрийн хэрэгсэл олдсонгүй."));
  }

  const exists = await PaymentMethod.findOne({
    _id: { $ne: paymentMethod._id },
    code,
    deletedAt: null,
  });

  if (exists) {
    return next(new ValidationError("Төлбөрийн төрлийн код давхардсан байна."));
  }
  let image: IImage | null = null;
  if (rawImage) {
    image = await Image.findById(rawImage);
    if (!image) {
      return next(new ValidationError("Зураг олдсонгүй.!"))
    }
  }
  if (rawImage) {

  }
  paymentMethod = await paymentMethod.set({
    name,
    code,
    image: image ? image._id : paymentMethod.image,
    isActive,
  }).save();

  res.status(200).json(paymentMethod);
});

export const apiPaymentMethodUpdate: IApi = {
  uri: "/api/payment-methods/:id",
  method: "PUT",
  body: {
    name: "string",
    code: "string",
    image: "string | null",
    isActive: "boolean",
  },
  response: "IPaymentMethod",
  description: "Admin payment method update api",
  validations: ["Check admin"],
};
