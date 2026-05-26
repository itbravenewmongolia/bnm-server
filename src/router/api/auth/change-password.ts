import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { ValidationError } from "../../../utils/error-handlers";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().required(),
});

type IBody = {
  oldPassword: string,
  newPassword: string,
}

export const authChangePasswordRouter = Router().post("/change-password", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const { 
    oldPassword, 
    newPassword 
  }: IBody = req.body;

  const admin = req.admin;
  
  if (!admin) {
    return next(new ValidationError("Админ олдсонгүй"));  
  } 

  if (!(await admin.validatePassword(oldPassword))) {
    return next(new ValidationError("Нууц үг буруу байна!"));
  }

  admin.set({
    password: newPassword,
  });

  await admin.save();

  res.status(200).json({ 
    message: "Нууц үг амжилттай өөрчлөгдлөө" 
  });
});

export const apiAuthChangePassword: IApi = {
  uri: "/api/auth/change-password",
  method: "POST",
  body: {
    oldPassword: "string",
    newPassword: "string",
  },
  response: {
    message: "string"
  },
  description: "Admin change password",
  validations: ["Check admin", "Check old password"]
}