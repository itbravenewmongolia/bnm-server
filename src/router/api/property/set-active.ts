import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { Property } from "../../../model/Property";
import { NotfoundError } from "../../../utils/error-handlers";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  isAdminActive: Joi.boolean().required()
});

type IBody = {
  isAdminActive: boolean
}

export const propertySetActiveRouter = Router().put("/:id/active", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const {
    isAdminActive
  }: IBody = req.body;

  const id = req.params.id;

  const property = await Property.findById(id);

  if (!property) {
    return next(new NotfoundError("Гэр олдсонгүй."));
  }

  await property.set({
    isAdminActive: isAdminActive
  }).save();

  res.status(200).json({
    success: true
  });
})

export const apiPropertySetActive: IApi = {
  uri: "/api/properties/:id/active",
  method: "PUT",
  body: {
    isAdminActive: "boolean"
  },
  response: {
    success: "true",
  },
  description: "Admin property set active api",
  validations: ["Check admin", "Check property"]
}