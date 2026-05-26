import { NextFunction, Router } from "express";
import { Request, Response } from "../../../middlewares/user-auth";
import { validate } from "../../../middlewares/validate.middleware";
import { ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";
import { User } from "../../../model/User";
import Joi from "joi";

const schema = Joi.object({
  lastName: Joi.string().required(),
  firstName: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

type IBody = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export const authRegisterRouter = Router().post("/register", validate(schema), async (req: Request, res: Response, next: NextFunction) => {
  const {
    firstName,
    lastName,
    email,
    password
  }: IBody = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() });

  if (user) {
    return next(new ValidationError("Имэйл хаяг бүртгэлтэй байна!"));
  }

  const newUser = new User({
    firstName,
    lastName,
    email: email.toLowerCase().trim(),
    userName: email.toLowerCase().trim()
  });

  await newUser.createPassword(password);
  await newUser.save();
  res.json(newUser);
});

export const appAuthRegister: IApi = {
  uri: "/api/auth/register",
  method: "POST",
  body: {
    firstName: "string",
    lastName: "string",
    email: "string",
    password: "string",
  },
  response: "IUser",
  description: "App user auth register",
  validations: ["Check email"]
}