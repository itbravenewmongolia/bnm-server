import { NextFunction, Router } from "express";
import Joi from "joi";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";
import { PaymentMethod } from "../../../model/PaymentMethod";
import { ValidationError } from "../../../utils/error-handlers";
import { Image, IImage } from "../../../model/Image";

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

export const paymentMethodCreateRouter = Router().post("/", auth, validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    name,
    code,
    image: rawImage,
    isActive,
  }: IBody = req.body;

  const exists = await PaymentMethod.findOne({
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
      return next(new ValidationError("Зураг олдсо"))
    }
  }

  const paymentMethod = await PaymentMethod.create({
    name,
    code,
    image: image,
    isActive,
  });

  res.status(200).json(paymentMethod);
});

export const apiPaymentMethodCreate: IApi = {
  uri: "/api/payment-methods",
  method: "POST",
  body: {
    name: "string",
    code: "string",
    image: "string | null",
    isActive: "boolean",
  },
  response: "IPaymentMethod",
  description: "Admin payment method create api",
  validations: ["Check admin"],
};
