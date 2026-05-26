import { NextFunction, Router } from "express";
import { validate } from "../../../middlewares/validate.middleware";
import Joi from "joi";
import { Request, Response } from "../../../middlewares/admin-sign";
import { Admin } from "../../../model/Admin";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  phone: Joi.string().required(),
  email: Joi.string().required(),
  password: Joi.string().required()
});

type IBody = {
  firstName: string,
  lastName: string,
  email: string,
  phone: string,
  password: string
}

export const authRegisterRouter = Router().post("/register", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const { 
    firstName, 
    lastName, 
    email, 
    phone, 
    password 
  }: IBody = req.body;

  const admin = await Admin.findOne({ email: email }).select('+password');

  if (admin) {
    return next(new ValidationError("Имэйл хаяг бүртгэлтэй байна!"))
  }

  try {
    const admin = await Admin.create({
      email,
      firstName,
      lastName,
      phone,
      password,
      userName: email,
    });
    const newPassword = await admin.createPassword(password);
    admin.set({
      password: newPassword,
    });
    await admin.save();
    res.json(admin);
  } catch (err) {
    return next(err);
  }
});

export const apiAuthRegister: IApi = {
  uri: "/api/auth/register",
  method: "POST",
  body: {
    firstName: "string",
    lastName: "string",
    email: "string",
    phone: "string",
    password: "string",
  },
  response: "IAdmin",
  description: "Admin auth register",
  validations: ["Check email"]
}