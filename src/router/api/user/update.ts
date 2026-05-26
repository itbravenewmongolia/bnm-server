import { NextFunction, Router } from "express";
import { auth, Request, Response } from "../../../middlewares/admin-auth";
import { User } from "../../../model/User";
import Joi from "joi";
import { validate } from "../../../middlewares/validate.middleware";
import { NotfoundError, ValidationError } from "../../../utils/error-handlers";
import { IApi } from "../../pub/documentation/get-apis";

const schema = Joi.object({
  email: Joi.string().email().required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  phone: Joi.string().required(),
});

type IBody = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
};

export const userUpdateRouter = Router().put("/:id", validate(schema), auth, async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { email, firstName, lastName, phone }: IBody = req.body;
  const user = await User.findById(id);
  if ( !user ) {
    return next(new NotfoundError("Хэрэглэгч олдсонгүй"));
  }

  const existingUser = await User.findOne({ email, _id: { $ne: user._id } });

  if ( existingUser ) {
    return next(new ValidationError("Имэйл хаяг бүртгэлтэй байна!"));
  }

  user.set({
    email,
    firstName,
    lastName,
    phone,
  });
  await user.save();

  res.json(user);
});

export const apiUserUpdate: IApi = {
  uri: "/api/users/:id",
  method: "PUT",
  body: {
    email: "string",
    firstName: "string",
    lastName: "string",
    phone: "string",
  },
  response: "IUser",
  description: "Admin user update api",
  validations: ["Check admin"]
}